"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Check,
  ClipboardCopy,
  FileDiff,
  GitBranch,
  GitMerge,
  KeyRound,
  ListChecks,
  ScrollText,
  Tag,
  Timer,
  Users,
  FileText,
} from "lucide-react";
import {
  COMMIT_TYPES,
  branchName,
  changelog,
  codeowners,
  commitLines,
  conflictMarkers,
  diffOverlap,
  lintCommit,
  nextVersion,
  parseDiff,
  prDescription,
  reviewEstimate,
  scanSecrets,
} from "@/lib/devtools";
import styles from "./toolkit.module.css";

const TOOLS = [
  { id: "overlap", label: "Diff overlap", icon: GitMerge, blurb: "Will two branches collide? Paste both diffs (against the same base)." },
  { id: "review", label: "Review size", icon: Timer, blurb: "How big is this pull request, and how long will a careful review take?" },
  { id: "secrets", label: "Secret scan", icon: KeyRound, blurb: "Catch keys, tokens and .env files in a diff before you push it." },
  { id: "conflicts", label: "Conflict markers", icon: FileDiff, blurb: "Find leftover <<<<<<< / ======= / >>>>>>> markers in a file." },
  { id: "commit", label: "Commit message", icon: ListChecks, blurb: "Check a message against Conventional Commits and common team rules." },
  { id: "branch", label: "Branch name", icon: GitBranch, blurb: "Turn an issue title into a clean, consistent branch name." },
  { id: "version", label: "Version bump", icon: Tag, blurb: "Paste `git log --oneline` since the last tag to get the next semantic version." },
  { id: "changelog", label: "Changelog", icon: ScrollText, blurb: "Release notes grouped by features, fixes and breaking changes." },
  { id: "pr", label: "PR description", icon: FileText, blurb: "A complete pull-request description from your commits, ready to paste." },
  { id: "owners", label: "CODEOWNERS", icon: Users, blurb: "Who has to review these files? Last matching rule wins, as on GitHub." },
] as const;
type ToolId = (typeof TOOLS)[number]["id"];

function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="button secondary small"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          window.prompt("Copy this text:", text);
        }
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
    >
      {done ? <Check size={14} /> : <ClipboardCopy size={14} />} <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

const Risk = ({ level, children }: { level: "high" | "medium" | "low" | "ok"; children: ReactNode }) => (
  <p className={`${styles.verdict} ${styles[level]}`} role="status">
    {children}
  </p>
);

function OverlapTool() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const report = useMemo(() => (a.trim() && b.trim() ? diffOverlap(parseDiff(a), parseDiff(b)) : null), [a, b]);
  return (
    <>
      <div className={styles.two}>
        <Field label="Diff A" hint="git diff main...feature-a"><textarea rows={10} value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} /></Field>
        <Field label="Diff B" hint="git diff main...feature-b"><textarea rows={10} value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} /></Field>
      </div>
      {report && (
        <>
          <Risk level={report.risk}>
            <strong>{report.risk.toUpperCase()} risk.</strong> {report.summary}
          </Risk>
          {report.sharedFiles.length > 0 && (
            <table className={styles.table}>
              <thead><tr><th>Shared file</th><th>Hunks in the same place</th></tr></thead>
              <tbody>{report.sharedFiles.map((f) => <tr key={f.path}><td><code>{f.path}</code></td><td>{f.overlappingHunks}</td></tr>)}</tbody>
            </table>
          )}
          <p className="muted">Only in A: {report.onlyA.length || "none"} · only in B: {report.onlyB.length || "none"}</p>
        </>
      )}
    </>
  );
}

function ReviewTool() {
  const [diff, setDiff] = useState("");
  const r = useMemo(() => reviewEstimate(parseDiff(diff)), [diff]);
  return (
    <>
      <Field label="Diff" hint="git diff main...HEAD, or add .diff to a GitHub pull-request URL"><textarea rows={10} value={diff} onChange={(e) => setDiff(e.target.value)} spellCheck={false} /></Field>
      <dl className={styles.stats}>
        <div><dt>Size</dt><dd>{r.changed ? r.size : "—"}</dd></div>
        <div><dt>Files</dt><dd>{r.files}</dd></div>
        <div><dt>Lines</dt><dd><span className="green">+{r.added}</span> <span className={styles.minus}>−{r.removed}</span></dd></div>
        <div><dt>Review time</dt><dd>{r.minutes ? `~${r.minutes} min` : "—"}</dd></div>
      </dl>
      <Risk level={r.changed > 400 ? "medium" : "ok"}>{r.advice}</Risk>
      {r.biggest.length > 0 && <p className="muted">Start with: {r.biggest.map((p) => <code key={p}>{p} </code>)}</p>}
    </>
  );
}

function SecretsTool() {
  const [diff, setDiff] = useState("");
  const findings = useMemo(() => scanSecrets(parseDiff(diff)), [diff]);
  return (
    <>
      <Field label="Diff to check" hint="git diff --cached shows what you are about to commit. Nothing leaves your browser."><textarea rows={10} value={diff} onChange={(e) => setDiff(e.target.value)} spellCheck={false} /></Field>
      {diff.trim() &&
        (findings.length ? (
          <>
            <Risk level="high"><strong>{findings.length} possible secret{findings.length === 1 ? "" : "s"}.</strong> Remove them, rotate anything already pushed, and load secrets from the environment instead.</Risk>
            <table className={styles.table}>
              <thead><tr><th>File</th><th>Line</th><th>Looks like</th><th>Line (masked)</th></tr></thead>
              <tbody>{findings.map((f, i) => <tr key={i}><td><code>{f.path}</code></td><td>{f.line}</td><td>{f.kind}</td><td><code>{f.preview}</code></td></tr>)}</tbody>
            </table>
          </>
        ) : (
          <Risk level="ok">No secret-looking values in the added lines.</Risk>
        ))}
    </>
  );
}

function ConflictsTool() {
  const [text, setText] = useState("");
  const r = useMemo(() => conflictMarkers(text), [text]);
  return (
    <>
      <Field label="File contents"><textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Field>
      {text.trim() &&
        (r.blocks.length ? (
          <>
            <Risk level="high">
              <strong>{r.complete} conflict{r.complete === 1 ? "" : "s"}</strong>
              {r.broken ? ` and ${r.broken} incomplete marker block${r.broken === 1 ? "" : "s"}` : ""} still in this file.
            </Risk>
            <ul>{r.blocks.map((b, i) => <li key={i}>Lines {b.start}–{b.end ?? "end of file"}{b.middle ? ` (split at ${b.middle})` : " — no ======= separator"}</li>)}</ul>
          </>
        ) : (
          <Risk level="ok">No conflict markers. Safe to commit.</Risk>
        ))}
    </>
  );
}

function CommitTool() {
  const [msg, setMsg] = useState("");
  const r = useMemo(() => lintCommit(msg), [msg]);
  return (
    <>
      <Field label="Commit message" hint={`Types: ${COMMIT_TYPES.join(", ")}. Add ! or a BREAKING CHANGE: footer for breaking changes.`}>
        <textarea rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={"feat(cart): add VAT to order totals\n\nEU orders must show tax separately."} />
      </Field>
      {msg.trim() && (r.ok ? (
        <Risk level="ok"><strong>Looks good.</strong> {r.parsed.breaking ? "Marked as a breaking change." : ""}</Risk>
      ) : (
        <>
          <Risk level="medium"><strong>{r.issues.length} thing{r.issues.length === 1 ? "" : "s"} to fix</strong></Risk>
          <ul>{r.issues.map((i) => <li key={i}>{i}</li>)}</ul>
        </>
      ))}
      <p className="muted">Header: {msg.split("\n")[0].length} / 72 characters</p>
    </>
  );
}

function BranchTool() {
  const [type, setType] = useState("feat");
  const [title, setTitle] = useState("");
  const [issue, setIssue] = useState("");
  const name = branchName(type, title, issue);
  return (
    <>
      <div className={styles.row}>
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {["feat", "fix", "chore", "docs", "refactor", "test", "hotfix"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Issue (optional)"><input value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="#482" maxLength={12} /></Field>
        <Field label="Issue title"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Crash when the cart is empty" maxLength={200} /></Field>
      </div>
      <pre className={styles.output}>git switch -c {name}</pre>
      <div className={styles.actions}><Copy text={name} label="Copy name" /><Copy text={`git switch -c ${name}`} label="Copy command" /></div>
    </>
  );
}

function VersionTool() {
  const [current, setCurrent] = useState("1.0.0");
  const [log, setLog] = useState("");
  const r = useMemo(() => nextVersion(current, commitLines(log)), [current, log]);
  return (
    <>
      <div className={styles.row}>
        <Field label="Current version"><input value={current} onChange={(e) => setCurrent(e.target.value)} maxLength={20} /></Field>
      </div>
      <Field label="Commits since the last release" hint="git log --oneline v1.0.0..HEAD"><textarea rows={8} value={log} onChange={(e) => setLog(e.target.value)} spellCheck={false} /></Field>
      {"error" in r ? (
        <Risk level="medium">{r.error}</Risk>
      ) : (
        <Risk level={r.bump === "major" ? "high" : r.bump === "none" ? "low" : "ok"}>
          <strong>{r.bump === "none" ? current : r.next}</strong> — {r.bump === "none" ? "" : `${r.bump} release. `}{r.reason}
        </Risk>
      )}
    </>
  );
}

function ChangelogTool() {
  const [version, setVersion] = useState("v1.1.0");
  const [log, setLog] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const md = useMemo(() => (log.trim() ? changelog(commitLines(log), version, today) : ""), [log, version, today]);
  return (
    <>
      <div className={styles.row}><Field label="Version"><input value={version} onChange={(e) => setVersion(e.target.value)} maxLength={20} /></Field></div>
      <Field label="Commits" hint="git log --oneline v1.0.0..HEAD — chore, ci and style commits are left out"><textarea rows={8} value={log} onChange={(e) => setLog(e.target.value)} spellCheck={false} /></Field>
      {md && <><pre className={styles.output}>{md}</pre><div className={styles.actions}><Copy text={md} label="Copy Markdown" /></div></>}
    </>
  );
}

function PrTool() {
  const [d, setD] = useState({ title: "", why: "", log: "", testing: "", issue: "", risky: false });
  const md = prDescription({ ...d, commits: commitLines(d.log) });
  return (
    <>
      <div className={styles.two}>
        <div>
          <Field label="Title"><input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} maxLength={120} /></Field>
          <Field label="Why"><textarea rows={3} value={d.why} onChange={(e) => setD({ ...d, why: e.target.value })} /></Field>
          <Field label="Commits" hint="git log --oneline main..HEAD"><textarea rows={4} value={d.log} onChange={(e) => setD({ ...d, log: e.target.value })} spellCheck={false} /></Field>
          <Field label="How you tested it"><textarea rows={3} value={d.testing} onChange={(e) => setD({ ...d, testing: e.target.value })} /></Field>
          <div className={styles.row}>
            <Field label="Closes issue"><input value={d.issue} onChange={(e) => setD({ ...d, issue: e.target.value })} placeholder="#12" maxLength={12} /></Field>
            <label className={styles.check}><input type="checkbox" checked={d.risky} onChange={(e) => setD({ ...d, risky: e.target.checked })} /> Risky area</label>
          </div>
        </div>
        <div>
          <pre className={styles.output}>{md}</pre>
          <div className={styles.actions}><Copy text={md} label="Copy Markdown" /></div>
        </div>
      </div>
    </>
  );
}

function OwnersTool() {
  const [rules, setRules] = useState("* @org/everyone\n*.md @org/docs\n/backend/ @org/api\n**/migrations/** @org/dba");
  const [paths, setPaths] = useState("README.md\nbackend/app/main.py\nbackend/migrations/versions/0005.py\ncomponents/toolkit.tsx");
  const r = useMemo(() => codeowners(rules, paths.split("\n")), [rules, paths]);
  const reviewers = [...new Set(r.flatMap((x) => x.owners))];
  return (
    <>
      <div className={styles.two}>
        <Field label="CODEOWNERS"><textarea rows={8} value={rules} onChange={(e) => setRules(e.target.value)} spellCheck={false} /></Field>
        <Field label="Changed files" hint="git diff --name-only main...HEAD"><textarea rows={8} value={paths} onChange={(e) => setPaths(e.target.value)} spellCheck={false} /></Field>
      </div>
      <table className={styles.table}>
        <thead><tr><th>File</th><th>Owners</th><th>Matched rule</th></tr></thead>
        <tbody>{r.map((x) => <tr key={x.path}><td><code>{x.path}</code></td><td>{x.owners.join(" ") || <span className="muted">nobody</span>}</td><td><code>{x.rule ?? "—"}</code></td></tr>)}</tbody>
      </table>
      {reviewers.length > 0 && <p>Request review from: <strong>{reviewers.join(", ")}</strong></p>}
    </>
  );
}

const PANELS: Record<ToolId, () => ReactNode> = {
  overlap: OverlapTool,
  review: ReviewTool,
  secrets: SecretsTool,
  conflicts: ConflictsTool,
  commit: CommitTool,
  branch: BranchTool,
  version: VersionTool,
  changelog: ChangelogTool,
  pr: PrTool,
  owners: OwnersTool,
};

export function Toolkit() {
  const [active, setActive] = useState<ToolId>("overlap");
  // The URL hash keeps the selected tool, so links like /toolkit#secrets open it directly.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      if (TOOLS.some((t) => t.id === id)) setActive(id as ToolId);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const tool = TOOLS.find((t) => t.id === active)!;
  const Panel = PANELS[active];
  return (
    <div className={styles.layout}>
      <nav className={styles.tabs} aria-label="Tools">
        {TOOLS.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            aria-current={active === t.id ? "page" : undefined}
            className={active === t.id ? styles.active : undefined}
          >
            <t.icon size={16} /> {t.label}
          </a>
        ))}
      </nav>
      <section className={`panel ${styles.panel}`} aria-labelledby="tool-title">
        <h2 id="tool-title">{tool.label}</h2>
        <p className="muted">{tool.blurb}</p>
        <Panel key={active} />
      </section>
    </div>
  );
}
