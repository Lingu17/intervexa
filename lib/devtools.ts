// Browser-only pull-request utilities for the public /toolkit page.
// Pure functions: nothing here touches the network, and everything is unit-tested (npm test).

export interface Hunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
}

export interface AddedLine {
  line: number;
  text: string;
}

export interface DiffFile {
  path: string;
  added: number;
  removed: number;
  hunks: Hunk[];
  addedLines: AddedLine[];
  isNew: boolean;
  isDeleted: boolean;
  isBinary: boolean;
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/** Parse `git diff` / GitHub `.diff` output into files, hunks and added lines. */
export function parseDiff(text: string): DiffFile[] {
  const files: DiffFile[] = [];
  let file: DiffFile | null = null;
  let newLine = 0;
  const start = (path: string) => {
    file = { path, added: 0, removed: 0, hunks: [], addedLines: [], isNew: false, isDeleted: false, isBinary: false };
    files.push(file);
  };
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    if (raw.startsWith("diff --git ")) {
      const m = raw.match(/ b\/(.+)$/);
      start(m ? m[1] : raw.slice(11));
      continue;
    }
    if (raw.startsWith("+++ ")) {
      const path = raw.slice(4).replace(/^b\//, "").trim();
      if (!file) start(path);
      else if (path !== "/dev/null") (file as DiffFile).path = path;
      continue;
    }
    if (raw.startsWith("--- ")) {
      if (!file) start(raw.slice(4).replace(/^a\//, "").trim());
      continue;
    }
    if (!file) continue;
    const f = file as DiffFile;
    if (raw.startsWith("new file mode")) f.isNew = true;
    else if (raw.startsWith("deleted file mode")) f.isDeleted = true;
    else if (raw.startsWith("Binary files")) f.isBinary = true;
    const h = raw.match(HUNK);
    if (h) {
      const hunk = {
        oldStart: Number(h[1]),
        oldLines: h[2] === undefined ? 1 : Number(h[2]),
        newStart: Number(h[3]),
        newLines: h[4] === undefined ? 1 : Number(h[4]),
      };
      f.hunks.push(hunk);
      newLine = hunk.newStart;
      continue;
    }
    if (!f.hunks.length) continue;
    if (raw.startsWith("+")) {
      f.added += 1;
      f.addedLines.push({ line: newLine, text: raw.slice(1) });
      newLine += 1;
    } else if (raw.startsWith("-")) {
      f.removed += 1;
    } else if (raw.startsWith(" ")) {
      newLine += 1;
    }
  }
  return files;
}

export interface OverlapFile {
  path: string;
  overlappingHunks: number;
}

export interface OverlapReport {
  risk: "high" | "medium" | "low";
  sharedFiles: OverlapFile[];
  onlyA: string[];
  onlyB: string[];
  summary: string;
}

const touches = (a: Hunk, b: Hunk, slack = 3) =>
  a.oldStart <= b.oldStart + Math.max(b.oldLines, 1) - 1 + slack && b.oldStart <= a.oldStart + Math.max(a.oldLines, 1) - 1 + slack;

/** Compare two diffs taken against the same base: shared files, and hunks close enough to conflict. */
export function diffOverlap(a: DiffFile[], b: DiffFile[]): OverlapReport {
  const byPath = new Map(b.map((f) => [f.path, f]));
  const sharedFiles: OverlapFile[] = [];
  for (const fa of a) {
    const fb = byPath.get(fa.path);
    if (!fb) continue;
    const overlappingHunks = fa.hunks.filter((ha) => fb.hunks.some((hb) => touches(ha, hb))).length;
    sharedFiles.push({ path: fa.path, overlappingHunks });
  }
  const shared = new Set(sharedFiles.map((f) => f.path));
  const conflicts = sharedFiles.filter((f) => f.overlappingHunks > 0);
  const risk = conflicts.length ? "high" : sharedFiles.length ? "medium" : "low";
  const summary =
    risk === "high"
      ? `${conflicts.length} file${conflicts.length === 1 ? "" : "s"} changed in the same place by both — expect a merge conflict or a semantic clash.`
      : risk === "medium"
        ? `Both change ${sharedFiles.length} file${sharedFiles.length === 1 ? "" : "s"}, in different places. Usually merges cleanly; run the tests on the combined result.`
        : "No shared files. These changes are unlikely to interact textually.";
  return {
    risk,
    sharedFiles: sharedFiles.sort((x, y) => y.overlappingHunks - x.overlappingHunks || x.path.localeCompare(y.path)),
    onlyA: a.map((f) => f.path).filter((p) => !shared.has(p)),
    onlyB: b.map((f) => f.path).filter((p) => !shared.has(p)),
    summary,
  };
}

/** Effort to review a diff. Reviews lose effectiveness beyond ~400 changed lines (SmartBear/Cisco study). */
export function reviewEstimate(files: DiffFile[]) {
  const added = files.reduce((s, f) => s + f.added, 0);
  const removed = files.reduce((s, f) => s + f.removed, 0);
  const changed = added + removed;
  const minutes = changed === 0 ? 0 : Math.max(5, Math.round(changed / 7 / 5) * 5);
  const size = changed <= 50 ? "XS" : changed <= 200 ? "S" : changed <= 400 ? "M" : changed <= 1000 ? "L" : "XL";
  const advice =
    changed > 400
      ? "Large: consider splitting it into smaller pull requests (refactors, then behaviour changes)."
      : changed === 0
        ? "Paste a diff to estimate it."
        : "A comfortable size to review in one sitting.";
  const biggest = [...files].sort((x, y) => y.added + y.removed - (x.added + x.removed)).slice(0, 3).map((f) => f.path);
  return { files: files.length, added, removed, changed, minutes, size, advice, biggest };
}

const SECRET_RULES: { kind: string; pattern: RegExp }[] = [
  { kind: "Private key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { kind: "AWS access key ID", pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { kind: "GitHub token", pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/ },
  { kind: "Slack token", pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { kind: "Google API key", pattern: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { kind: "Stripe live key", pattern: /\b(?:sk|rk)_live_[0-9A-Za-z]{16,}\b/ },
  { kind: "Hard-coded password", pattern: /\b(?:password|passwd|pwd|secret|api[_-]?key|token)\b\s*[:=]\s*["'][^"'\s]{8,}["']/i },
];

export interface SecretFinding {
  path: string;
  line: number;
  kind: string;
  preview: string;
}

const mask = (s: string) => (s.length <= 8 ? "••••" : `${s.slice(0, 4)}••••${s.slice(-2)}`);

/** Added lines that look like credentials. Values are masked in the report so it is safe to share. */
export function scanSecrets(files: DiffFile[]): SecretFinding[] {
  const out: SecretFinding[] = [];
  for (const f of files) {
    if (/(^|\/)\.env(\.|$)/.test(f.path) && !/\.example$|\.sample$|\.template$/.test(f.path) && f.added) {
      out.push({ path: f.path, line: 1, kind: "Environment file committed", preview: f.path });
    }
    for (const { line, text } of f.addedLines) {
      for (const rule of SECRET_RULES) {
        const m = text.match(rule.pattern);
        if (m) {
          out.push({ path: f.path, line, kind: rule.kind, preview: text.replace(m[0], mask(m[0])).trim().slice(0, 120) });
          break;
        }
      }
    }
  }
  return out;
}

export interface ConflictBlock {
  start: number;
  middle: number | null;
  end: number | null;
}

/** Leftover merge-conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) with 1-based line numbers. */
export function conflictMarkers(text: string): { blocks: ConflictBlock[]; complete: number; broken: number } {
  const blocks: ConflictBlock[] = [];
  let open: ConflictBlock | null = null;
  text.replace(/\r\n/g, "\n").split("\n").forEach((line, i) => {
    const n = i + 1;
    if (line.startsWith("<<<<<<<")) {
      if (open) blocks.push(open);
      open = { start: n, middle: null, end: null };
    } else if (open && line.startsWith("=======") && (open as ConflictBlock).middle === null) {
      (open as ConflictBlock).middle = n;
    } else if (line.startsWith(">>>>>>>")) {
      if (open) {
        (open as ConflictBlock).end = n;
        blocks.push(open);
        open = null;
      } else blocks.push({ start: n, middle: null, end: n });
    }
  });
  if (open) blocks.push(open);
  const complete = blocks.filter((b) => b.middle !== null && b.end !== null && b.start !== b.end).length;
  return { blocks, complete, broken: blocks.length - complete };
}

export const COMMIT_TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];

export interface ParsedCommit {
  type: string | null;
  scope: string | null;
  breaking: boolean;
  subject: string;
  body: string;
}

const HEADER = /^(\w+)(?:\(([^)]+)\))?(!)?: (.+)$/;

export function parseCommit(message: string): ParsedCommit {
  const [header = "", ...rest] = message.replace(/\r\n/g, "\n").trim().split("\n");
  const body = rest.join("\n").trim();
  const m = header.match(HEADER);
  const breaking = !!m?.[3] || /^BREAKING[ -]CHANGE:/m.test(body);
  return m
    ? { type: m[1].toLowerCase(), scope: m[2] ?? null, breaking, subject: m[4].trim(), body }
    : { type: null, scope: null, breaking, subject: header.trim(), body };
}

const PAST_OR_ING = /^(added|fixed|updated|removed|changed|created|improved|refactored|adding|fixing|updating|removing|changing|creating|improving|refactoring|adds|fixes|updates|removes|changes)\b/i;

/** Conventional Commits check with the usual team conventions (length, mood, punctuation, blank line). */
export function lintCommit(message: string): { ok: boolean; issues: string[]; parsed: ParsedCommit } {
  const issues: string[] = [];
  const lines = message.replace(/\r\n/g, "\n").trim().split("\n");
  const header = lines[0] ?? "";
  const parsed = parseCommit(message);
  if (!header) return { ok: false, issues: ["The message is empty."], parsed };
  if (!parsed.type) issues.push("Start with a type and colon, e.g. “fix: handle empty carts” or “feat(auth): add passkeys”.");
  else if (!COMMIT_TYPES.includes(parsed.type)) issues.push(`Unknown type “${parsed.type}”. Use one of: ${COMMIT_TYPES.join(", ")}.`);
  if (header.length > 72) issues.push(`Header is ${header.length} characters; keep it within 72 (50 is ideal).`);
  if (/\.$/.test(header)) issues.push("Drop the full stop at the end of the header.");
  if (parsed.subject && PAST_OR_ING.test(parsed.subject)) issues.push("Use the imperative mood: “add”, “fix”, “remove” — as in “this commit will …”.");
  if (parsed.type && /^[A-Z][a-z]/.test(parsed.subject)) issues.push("Start the description in lower case after the type.");
  if (lines.length > 1 && lines[1].trim() !== "") issues.push("Leave a blank line between the header and the body.");
  if (lines.slice(2).some((l) => l.length > 100)) issues.push("Wrap body lines at about 72–100 characters.");
  return { ok: issues.length === 0, issues, parsed };
}

/** `feat/123-add-dark-mode` from a type, an issue number and a title. */
export function branchName(type: string, title: string, issue?: string): string {
  const slug = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const num = (issue ?? "").replace(/\D/g, "");
  const body = [num, slug].filter(Boolean).join("-").slice(0, 50).replace(/-+$/, "");
  return `${type || "feat"}/${body || "change"}`;
}

const COMMIT_LINE = /^(?:[0-9a-f]{7,40}\s+)?(.*)$/i;

/** One commit header per line, as from `git log --oneline` (hashes are ignored). */
export function commitLines(text: string): ParsedCommit[] {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => parseCommit((l.match(COMMIT_LINE)?.[1] ?? l).replace(/^[-*]\s+/, "")));
}

export function nextVersion(current: string, commits: ParsedCommit[]) {
  const m = current.trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) return { error: "Use a version like 1.4.2 or v0.9.0." } as const;
  let [major, minor, patch] = m.slice(1).map(Number);
  const breaking = commits.filter((c) => c.breaking);
  const feats = commits.filter((c) => c.type === "feat");
  const fixes = commits.filter((c) => c.type === "fix" || c.type === "perf");
  let bump: "major" | "minor" | "patch" | "none" = "none";
  let reason = "No feat, fix or breaking commits: no release needed.";
  if (breaking.length) {
    if (major === 0) {
      bump = "minor";
      reason = `${breaking.length} breaking change(s); before 1.0.0 breaking changes bump the minor version.`;
    } else {
      bump = "major";
      reason = `${breaking.length} breaking change(s).`;
    }
  } else if (feats.length) {
    bump = "minor";
    reason = `${feats.length} new feature(s).`;
  } else if (fixes.length) {
    bump = "patch";
    reason = `${fixes.length} fix(es) only.`;
  }
  if (bump === "major") [major, minor, patch] = [major + 1, 0, 0];
  else if (bump === "minor") [minor, patch] = [minor + 1, 0];
  else if (bump === "patch") patch += 1;
  const prefix = current.trim().startsWith("v") ? "v" : "";
  return { bump, next: `${prefix}${major}.${minor}.${patch}`, reason } as const;
}

const SECTIONS: [string, (c: ParsedCommit) => boolean][] = [
  ["⚠ Breaking changes", (c) => c.breaking],
  ["Features", (c) => c.type === "feat"],
  ["Fixes", (c) => c.type === "fix"],
  ["Performance", (c) => c.type === "perf"],
  ["Documentation", (c) => c.type === "docs"],
  ["Other changes", (c) => !["feat", "fix", "perf", "docs"].includes(c.type ?? "") && c.type !== "chore" && c.type !== "ci" && c.type !== "style"],
];

/** Markdown release notes grouped by kind; chores, CI and style commits are left out. */
export function changelog(commits: ParsedCommit[], version: string, date: string): string {
  const lines = [`## ${version} (${date})`, ""];
  const used = new Set<ParsedCommit>();
  for (const [title, test] of SECTIONS) {
    const items = commits.filter((c) => !used.has(c) && test(c));
    if (!items.length) continue;
    items.forEach((c) => used.add(c));
    lines.push(`### ${title}`, "", ...items.map((c) => `- ${c.scope ? `**${c.scope}:** ` : ""}${c.subject}`), "");
  }
  if (lines.length === 2) lines.push("_No user-facing changes._", "");
  return lines.join("\n").trimEnd() + "\n";
}

export interface PrDetails {
  title: string;
  why: string;
  commits: ParsedCommit[];
  testing: string;
  issue: string;
  risky: boolean;
}

export function prDescription(d: PrDetails): string {
  const issue = d.issue.replace(/\D/g, "");
  const changes = d.commits.length ? d.commits.map((c) => `- ${c.scope ? `${c.scope}: ` : ""}${c.subject}`) : ["- _List the main changes_"];
  return [
    `## ${d.title.trim() || "Summary"}`,
    "",
    d.why.trim() || "_Why is this change needed?_",
    ...(issue ? ["", `Closes #${issue}`] : []),
    "",
    "### Changes",
    ...changes,
    "",
    "### How it was tested",
    d.testing.trim() || "- [ ] Unit tests\n- [ ] Manually verified",
    "",
    "### Checklist",
    "- [ ] Tests added or updated",
    "- [ ] Docs / README updated if behaviour changed",
    "- [ ] No secrets, debug logs or commented-out code",
    `- [${d.commits.some((c) => c.breaking) ? "x" : " "}] Breaking change (migration notes included)`,
    ...(d.risky ? ["", "> **Reviewer note:** touches a risky area — please review carefully and test on staging."] : []),
  ].join("\n");
}

/** Convert a CODEOWNERS / gitignore-style pattern into a regular expression for a repo-relative path. */
export function ownerPattern(pattern: string): RegExp {
  let p = pattern.trim();
  const anchored = p.startsWith("/") || p.replace(/\/$/, "").includes("/");
  const dirOnly = p.endsWith("/");
  p = p.replace(/^\//, "").replace(/\/$/, "");
  let re = "";
  for (let i = 0; i < p.length; i++) {
    const ch = p[i];
    if (ch === "*" && p[i + 1] === "*") {
      const slash = p[i + 2] === "/";
      re += slash ? "(?:.*/)?" : ".*";
      i += slash ? 2 : 1;
    } else if (ch === "*") re += "[^/]*";
    else if (ch === "?") re += "[^/]";
    else re += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  const prefix = anchored ? "^" : "^(?:.*/)?";
  return new RegExp(`${prefix}${re}${dirOnly ? "/.*" : "(?:/.*)?"}$`);
}

/** Owners for each path: the last matching rule wins, as on GitHub. */
export function codeowners(content: string, paths: string[]): { path: string; owners: string[]; rule: string | null }[] {
  const rules = content
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+#.*$/, "").trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const [pattern, ...owners] = l.split(/\s+/);
      return { pattern, owners, re: ownerPattern(pattern) };
    });
  return paths
    .map((p) => p.trim().replace(/^\.?\//, ""))
    .filter(Boolean)
    .map((path) => {
      let hit: (typeof rules)[number] | null = null;
      for (const r of rules) if (r.re.test(path)) hit = r;
      return { path, owners: hit?.owners ?? [], rule: hit?.pattern ?? null };
    });
}
