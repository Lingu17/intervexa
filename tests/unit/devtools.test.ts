import test from "node:test";
import assert from "node:assert/strict";
import {
  branchName, changelog, codeowners, commitLines, conflictMarkers, diffOverlap, lintCommit,
  nextVersion, parseDiff, prDescription, reviewEstimate, scanSecrets,
} from "../../lib/devtools.ts";

const diffA = `diff --git a/app/cart.py b/app/cart.py
index 1111111..2222222 100644
--- a/app/cart.py
+++ b/app/cart.py
@@ -10,4 +10,5 @@ def total(items):
     subtotal = sum(i.price for i in items)
-    return subtotal
+    tax = subtotal * 0.2
+    return subtotal + tax
     # end
diff --git a/README.md b/README.md
--- a/README.md
+++ b/README.md
@@ -1 +1,2 @@
 # Shop
+Now with tax.
`;

const diffB = `diff --git a/app/cart.py b/app/cart.py
--- a/app/cart.py
+++ b/app/cart.py
@@ -11,2 +11,2 @@ def total(items):
-    return subtotal
+    return round(subtotal, 2)
diff --git a/app/api.py b/app/api.py
new file mode 100644
--- /dev/null
+++ b/app/api.py
@@ -0,0 +1,2 @@
+TOKEN = "${"ghp_" + "x".repeat(36)}"
+password = "${"hunter2" + "hunter2"}"
`;

test("diff parsing counts lines and tracks new-file line numbers", () => {
  const files = parseDiff(diffA);
  assert.deepEqual(files.map((f) => [f.path, f.added, f.removed]), [["app/cart.py", 2, 1], ["README.md", 1, 0]]);
  assert.deepEqual(files[0].addedLines.map((l) => l.line), [11, 12]);
  const b = parseDiff(diffB);
  assert.equal(b[1].path, "app/api.py");
  assert.equal(b[1].isNew, true);
});

test("overlap: same lines in both diffs is high risk", () => {
  const r = diffOverlap(parseDiff(diffA), parseDiff(diffB));
  assert.equal(r.risk, "high");
  assert.deepEqual(r.sharedFiles, [{ path: "app/cart.py", overlappingHunks: 1 }]);
  assert.deepEqual(r.onlyA, ["README.md"]);
  assert.deepEqual(r.onlyB, ["app/api.py"]);
  const far = parseDiff(diffB.replace("@@ -11,2 +11,2 @@", "@@ -90,2 +90,2 @@"));
  assert.equal(diffOverlap(parseDiff(diffA), far).risk, "medium");
  assert.equal(diffOverlap(parseDiff(diffA), []).risk, "low");
});

test("review estimate", () => {
  const r = reviewEstimate(parseDiff(diffA));
  assert.equal(r.changed, 4);
  assert.equal(r.size, "XS");
  assert.equal(r.minutes, 5);
  const big = reviewEstimate([{ path: "x", added: 700, removed: 100, hunks: [], addedLines: [], isNew: false, isDeleted: false, isBinary: false }]);
  assert.equal(big.size, "L");
  assert.match(big.advice, /split/);
});

test("secret scan masks values and reports file and line", () => {
  const found = scanSecrets(parseDiff(diffB));
  assert.deepEqual(found.map((f) => [f.path, f.line, f.kind]), [["app/api.py", 1, "GitHub token"], ["app/api.py", 2, "Hard-coded password"]]);
  assert.ok(!found[0].preview.includes("x".repeat(20)), "token is masked");
  const env = scanSecrets(parseDiff("diff --git a/.env b/.env\n--- /dev/null\n+++ b/.env\n@@ -0,0 +1 @@\n+DEBUG=1\n"));
  assert.equal(env[0].kind, "Environment file committed");
  assert.equal(scanSecrets(parseDiff("diff --git a/.env.example b/.env.example\n--- /dev/null\n+++ b/.env.example\n@@ -0,0 +1 @@\n+DEBUG=1\n")).length, 0);
});

test("conflict markers", () => {
  const r = conflictMarkers("a\n<<<<<<< HEAD\nx\n=======\ny\n>>>>>>> main\nb\n<<<<<<< HEAD\nz\n");
  assert.equal(r.complete, 1);
  assert.equal(r.broken, 1);
  assert.deepEqual(r.blocks[0], { start: 2, middle: 4, end: 6 });
  assert.equal(conflictMarkers("clean\n").blocks.length, 0);
});

test("commit lint", () => {
  assert.equal(lintCommit("feat(cart): add tax to totals").ok, true);
  const bad = lintCommit("Fixed the bug.\nmore text");
  assert.ok(bad.issues.some((i) => i.includes("type")));
  assert.ok(bad.issues.some((i) => i.includes("full stop")));
  assert.ok(bad.issues.some((i) => i.includes("blank line")));
  assert.ok(lintCommit("fix: Fixed login").issues.some((i) => i.includes("imperative")));
  assert.ok(lintCommit("feat!: drop python 3.9").parsed.breaking);
  assert.ok(lintCommit("wip: x").issues.some((i) => i.includes("Unknown type")));
});

test("branch names are short, ascii and prefixed", () => {
  assert.equal(branchName("fix", "Crash when cart is empty!", "#482"), "fix/482-crash-when-cart-is-empty");
  assert.equal(branchName("feat", "Café menu — don't break"), "feat/cafe-menu-dont-break");
  assert.ok(branchName("feat", "x".repeat(80)).length <= 55);
  assert.equal(branchName("", "   "), "feat/change");
});

test("version bump and changelog from git log --oneline", () => {
  const commits = commitLines("a1b2c3d feat(cart): add tax\n9f8e7d6 fix: round totals\n1234567 chore: bump deps\n- docs: explain tax");
  assert.deepEqual(nextVersion("v1.4.2", commits), { bump: "minor", next: "v1.5.0", reason: "1 new feature(s)." });
  assert.equal(nextVersion("1.4.2", commitLines("fix: x")).next, "1.4.3");
  assert.equal(nextVersion("1.4.2", commitLines("feat!: new api")).next, "2.0.0");
  assert.equal(nextVersion("0.9.1", commitLines("feat!: new api")).next, "0.10.0");
  assert.equal(nextVersion("1.0.0", commitLines("chore: x")).bump, "none");
  assert.ok("error" in nextVersion("one", commits));
  const md = changelog(commits, "v1.5.0", "2026-12-10");
  assert.ok(md.startsWith("## v1.5.0 (2026-12-10)"));
  assert.ok(md.includes("### Features\n\n- **cart:** add tax"));
  assert.ok(md.includes("### Fixes\n\n- round totals"));
  assert.ok(md.includes("### Documentation"));
  assert.ok(!md.includes("bump deps"));
});

test("PR description", () => {
  const md = prDescription({ title: "Add tax", why: "EU orders need VAT.", commits: commitLines("feat!: add tax"), testing: "", issue: "#12", risky: true });
  assert.ok(md.includes("Closes #12"));
  assert.ok(md.includes("- add tax"));
  assert.ok(md.includes("- [x] Breaking change"));
  assert.ok(md.includes("Reviewer note"));
});

test("CODEOWNERS: last matching rule wins, gitignore-style patterns", () => {
  const rules = "# owners\n* @team/all\n*.md @docs\n/app/ @backend\napp/payments/** @payments @security\n**/test_*.py @qa # tests\n";
  const r = codeowners(rules, ["README.md", "app/cart.py", "app/payments/stripe.py", "app/tests/test_cart.py", "web/app/x.ts", "docs/guide.md"]);
  assert.deepEqual(r.map((x) => x.owners.join(" ")), ["@docs", "@backend", "@payments @security", "@qa", "@team/all", "@docs"]);
  assert.equal(codeowners("", ["a.py"])[0].rule, null);
});
