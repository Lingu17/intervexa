<p align="center">
  <img src="docs/assets/readme-hero.svg" alt="Intervexa — Your code has a structure. Changes have consequences. Connect, index, explore, analyze." width="1200" />
</p>

<p align="center">
  <strong>A 3D developer workspace for revision-pinned source, dependency exploration, and pull-request interaction analysis.</strong><br />
  See how two pull requests interact before you merge them, with the evidence behind every finding.
</p>

<p align="center">
  <a href="https://intervexa-three.vercel.app/"><img src="https://img.shields.io/badge/Live%20demo-Open%20Intervexa-6366f1?style=for-the-badge" alt="Open the live Intervexa application" /></a>
  <a href="https://intervexa-three.vercel.app/#how-to-use"><img src="https://img.shields.io/badge/Guide-How%20to%20use-0ea5e9?style=for-the-badge" alt="How to use Intervexa" /></a>
</p>

<p align="center">
  <a href="https://github.com/Lingu17/intervexa/actions/workflows/ci.yml"><img src="https://github.com/Lingu17/intervexa/actions/workflows/ci.yml/badge.svg?branch=main" alt="Intervexa checks" /></a>
  <img src="https://img.shields.io/badge/Next.js-TypeScript-111827?style=flat-square" alt="Next.js and TypeScript" />
  <img src="https://img.shields.io/badge/3D-React%20Three%20Fiber-000000?style=flat-square" alt="React Three Fiber" />
  <img src="https://img.shields.io/badge/FastAPI-Python%203.14-009688?style=flat-square" alt="FastAPI on Python 3.14" />
  <img src="https://img.shields.io/badge/PostgreSQL-SQLAlchemy-4169E1?style=flat-square" alt="PostgreSQL and SQLAlchemy" />
  <img src="https://img.shields.io/badge/GitHub-App-24292f?style=flat-square" alt="GitHub App integration" />
</p>

<p align="center">
  <a href="#the-problem-worth-solving">Product</a> ·
  <a href="#engineering-decisions">Engineering</a> ·
  <a href="#architecture-and-design-choices">Architecture</a> ·
  <a href="#engineering-evidence">Verification</a> ·
  <a href="#run-and-explore">Run locally</a> ·
  <a href="#creator">Creator</a>
</p>

---

![Intervexa live homepage with interactive 3D architecture](docs/images/premium-home.jpg)

*Real application screenshot. The public architecture scene is a labeled conceptual example; connected repository views use indexed source. Orbit, pan, zoom, fit-to-view, search, type filters, relationship traversal, 2D fallback and fullscreen are available in the live app.*

## The problem worth solving

Two pull requests can each pass their own tests and still break a shared assumption when combined. Intervexa brings the code, pending changes, and verification evidence into one workspace so a developer can inspect that interaction before merging.

It is an early-access engineering project: static results are advisory hypotheses, not automatic proof of a defect.

## A two-minute product tour

1. **Connect** selected GitHub repositories through the read-only GitHub App.
2. **Index** a branch at an exact commit and explore its 3D module map.
3. **Search** indexed files, Python symbols and identifiers with source-line references.
4. **Sync and select** 2–10 open pull requests to analyze shared files, identifiers and Python contract changes.
5. **Review** findings, pinned revisions and coverage. Experimental verification requires a reviewed test and a separate isolated runner.

| Capability | What it demonstrates |
| --- | --- |
| Spatial code explorer | Custom Three.js geometry, typed AST entities, source navigation, relationship traversal, search/filter/pagination, pan/orbit/zoom/fit, demand rendering and accessible 2D fallback |
| Repository intelligence | Bounded concurrent fetching, Python AST symbols/imports, exact-commit source and lexical retrieval |
| PR interaction analysis | Scoped signature/return-key comparison, bounded pair selection, immutable snapshots and explicit uncertainty |
| Reliable background work | Persistent database queue, deduplication, bounded retries, leases, cancellation and stale-revision detection |
| Secure account workflows | Google/GitHub OAuth, explicit identity linking, Argon2 passwords, opaque hashed sessions, origin/CSRF and tenant checks |
| Optional BYOK assistance | Ephemeral provider keys, consent-bound source excerpts, citation checks and optional semantic embeddings |
| Practical workspace | Analysis history, findings, execution evidence, usage, profile, appearance, audit and export |
| Public PR toolkit | Ten browser-only utilities: diff overlap, review size, secret scan, conflict markers, commit lint, branch names, version bumps, changelogs, PR descriptions and CODEOWNERS |

## Built for a developer who needs the evidence

The interface pairs a restrained midnight workspace with warm editorial product sections. One primary 3D scene introduces the product; the authenticated explorer uses actual indexed files, imports and Python declarations. PR relationships have their own evidence diagram rather than a recycled architecture animation.

- **Find the relevant code:** switch repositories, filter entities, search files or symbols, traverse incoming/outgoing relationships and open pinned source.
- **Understand a potential interaction:** review two PR revisions, shared files, changed identifiers, static findings and explicitly separated execution evidence.
- **Recover from failure:** bounded request deadlines, readable service errors, retry controls and an immediately usable workspace shell.
- **Use it on your device:** responsive navigation checked at 1440, 1280, 768 and 390 pixels; reduced-motion and WebGL-unavailable users receive the same evidence controls in 2D.

For engineering reviewers: [redesign decisions and verification](docs/premium-redesign-report.md), [architecture](docs/architecture.md), [security and scope](docs/STATUS.md), and [real integration evidence](docs/github-integration-report.md). This is a working implementation with documented boundaries, not a claim that static analysis proves every defect.

## Real GitHub workflow, not a seeded demo

A dedicated private repository was created, pushed and pulled from this account. Two real open PRs provide a controlled response-key regression:

| State | Observed local behavior |
| --- | --- |
| Baseline | Pass |
| PR #1: rename `token` to `session` | Pass independently |
| PR #2: add a `token` consumer | Pass independently |
| Combined revisions | Repeatable `KeyError: 'token'` |

The deployed application discovered the repository, synchronized both PRs, and produced a source-grounded potential interaction identifying the removed `token` return key. A real push also invalidated the old snapshot and automatically triggered fresh analysis. The hosted result correctly remained **inconclusive** because its isolated runner is not configured. Local execution is separate evidence, not a claim of hosted sandbox verification.

![Real production finding from controlled GitHub pull requests](docs/images/premium-finding.jpg)

![Persisted PR revisions and advisory relationship diagram](docs/images/premium-pr-evidence.jpg)

*The live interaction explorer shows actual PR head revisions and shared changed identifiers. Zero shared files is shown honestly; a relationship is not a verified defect.*

## Engineering evidence

![Real main-branch repository index and spatial map](docs/images/premium-repository-map.jpg)

*The real private integration fixture supplies four indexed files and four Python declaration nodes at its baseline SHA. The selected function exposes its exact `auth.py:1` source and incoming declaration relationship; dynamic calls remain unresolved.*

| Check | Latest result |
| --- | --- |
| Backend regression suite | **185 passed** |
| Browser workflows | **14 passed** |
| Named acceptance scenarios | **100 / 100 passed** |
| Repeated controlled Git-state runs | **100 / 100 matched expected behavior**: 75 isolated-state passes, 25 intentional combined-state failures |
| TypeScript, ESLint and production build | Passed in the validated release; CI checks every push |
| Live integrations | Existing Google/GitHub sign-in configuration preserved; GitHub discovery, pinned source/search, PR sync and fresh static analysis reverified after redesign |
| Contact notifications | Production Resend message confirmed delivered; durable bounded retries |

The redesign release passed [GitHub CI run #15](https://github.com/Lingu17/intervexa/actions/runs/38133640399) and deployed to both services. A fresh production analysis completed in 18.73 seconds with one advisory finding and an honest unavailable-runner result.

The 100 scenarios exposed 11 initial failures that were fixed: signature distinctions, file/scope matching, nested return isolation and malformed runner evidence. Counts establish behavior on defined examples; they do not imply 100% general AI accuracy. See the [acceptance report](docs/acceptance-report.md) and [real GitHub report](docs/github-integration-report.md).

## Engineering decisions

| Engineering problem | Implementation | Inspect the code |
| :--- | :--- | :--- |
| A module map is only useful if it matches the commit you are reviewing | Files are fetched at an exact SHA, parsed into typed Python AST entities and imports, and rendered as a graph. | [`graph()`](backend/app/intelligence.py#L171), [GitHub client](backend/app/github.py) |
| Two PRs can break a shared contract without touching the same lines | Function signatures and dictionary return keys are compared across PR revisions; shared files and changed identifiers raise a bounded pair score. | [`compare_contracts`](backend/app/analyzer.py#L148), [analyzer](backend/app/analyzer.py) |
| Background analysis must survive retries and moving branches | A persistent database queue with leases, three bounded attempts, a 10-minute timeout, cancellation and stale-revision checks. | [Worker](backend/app/worker.py), [models](backend/app/models.py) |
| Repository code must never run on the API host | Verification goes to a separate Linux runner that needs a reviewed test and reports execution evidence back. | [Runner client](backend/app/runner_client.py), [runner service](runner/service.py) |
| Account security for a multi-provider app | Argon2 passwords, hashed opaque sessions, CSRF and exact-origin checks, tenant authorization and explicit identity linking. | [Security](backend/app/security.py), [social sign-in](backend/app/social.py) |
| AI help without storing anyone's key | Bring-your-own keys live only in request memory; source excerpts are sent only after explicit consent, and citations are checked. | [Providers](backend/app/providers.py) |
| "100% passed" can hide what was tested | 100 named acceptance scenarios and repeated controlled Git-state runs document exactly which behaviors are covered. | [Acceptance scenarios](backend/tests/test_hundred_scenarios.py), [browser tests](e2e) |

## Architecture and design choices

```mermaid
flowchart LR
    UI[Next.js / React / 3D interface] --> API[FastAPI authenticated API]
    API --> DB[(PostgreSQL / Supabase)]
    DB --> Q[Persistent queue worker]
    API --> GH[GitHub App: selected repositories]
    Q --> GH
    Q --> AST[Deterministic Python analysis]
    AST --> DB
    API -. consent + ephemeral key .-> AI[Optional AI provider]
    API -. reviewed test .-> R[Separate Linux runner]
    R -. execution evidence .-> DB
```

- **Evidence before certainty:** risk scores prioritize human review; unverified relationships stay labeled.
- **Responsiveness without stale identity:** immediate workspace shell, short-lived tab-memory caching and cache invalidation on mutation/logout/401.
- **Bounded work:** four parallel pinned-file requests, 60 indexed files, 50 KB per file and 500 KB source total.
- **Separate execution boundary:** repository code never executes on the API host.
- **Honest failure states:** unavailable runners, missing providers and temporary service failures surface recovery guidance instead of fabricated results.

## Run and explore

The hosted application needs no local installation: [open Intervexa](https://intervexa-three.vercel.app/login). Static exploration and analysis need no paid AI key. The frontend runs on Vercel; the Render API can sleep and cause cold-start delays.

For local development, use **Node 24, Python 3.14 and Git**. The full commands, configuration and supported scope are below.

## Current scope

Python static contracts and module-path imports are supported. Dynamic calls, fully resolved cross-language dependency graphs, higher-order PR interactions, SQL migration semantics, email verification/password recovery and multi-owner workspaces remain unfinished. Production AI and isolated execution require separately configured services. There is no uptime, compliance or universal accuracy claim.

The source is public in this repository, and the live homepage is shareable.

<details>
<summary><strong>Developer handbook — local setup, integrations, validation and security</strong></summary>

## PR toolkit

[`/toolkit`](https://intervexa-three.vercel.app/toolkit) is a public page of everyday pull-request utilities. They run entirely in the browser: no sign-in, no backend, and nothing pasted is uploaded. Each tool has its own link (for example `/toolkit#secrets`).

| # | Tool | What it does |
|---|---|---|
| 1 | **Diff overlap** | Paste two diffs against the same base: shared files and hunks close enough to conflict, rated high / medium / low. |
| 2 | **Review size** | Files, added and removed lines, an XS–XL size, an estimated review time and the files to start with; flags pull requests over ~400 changed lines. |
| 3 | **Secret scan** | Finds private keys, cloud and GitHub tokens, hard-coded passwords and committed `.env` files in added lines; values are masked in the report. |
| 4 | **Conflict markers** | Leftover `<<<<<<<` / `=======` / `>>>>>>>` blocks with line numbers, including incomplete ones. |
| 5 | **Commit message** | Conventional Commits check plus common rules: header length, imperative mood, no trailing full stop, blank line before the body. |
| 6 | **Branch name** | `fix/482-crash-when-the-cart-is-empty` from a type, issue number and title, with a copyable `git switch -c` command. |
| 7 | **Version bump** | Next semantic version from `git log --oneline` (breaking → major, or minor before 1.0; feat → minor; fix → patch). |
| 8 | **Changelog** | Markdown release notes grouped into breaking changes, features, fixes, performance and docs; chores are left out. |
| 9 | **PR description** | Summary, linked issue, change list from commits, testing notes and a review checklist, ready to paste. |
| 10 | **CODEOWNERS** | Owners for each changed file using GitHub's rules (gitignore-style patterns, last match wins) and the reviewers to request. |

The logic is in [`lib/devtools.ts`](lib/devtools.ts) and is covered by `npm test` (Node's built-in test runner), which CI runs before the build.

## Run locally (Windows PowerShell)

Requires Node 24, Python 3.14, and Git. No paid service is required for application startup.

```powershell
npm ci
python -m venv .venv
.\.venv\Scripts\python -m pip install -r backend\requirements.lock.txt
Copy-Item .env.example .env.local
Copy-Item backend\.env.example backend\.env
Set-Location backend
..\.venv\Scripts\python -m alembic upgrade head
..\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

In a second terminal from the project root:

```powershell
npm run dev
```

Open **http://localhost:3000** or **http://127.0.0.1:3000**. Both exact local aliases at the configured port are allowed in development; production requires exact HTTPS origins. Register with any valid personal email. There is no seeded repository or default credential; conceptual public previews are labeled. SQLite is local-only. For PostgreSQL, supply `DATABASE_URL=postgresql+psycopg://...`; `compose.yaml` can create a local database when Docker is available, with a password you supply via environment.

## Repository intelligence and account setup

From a connected repository, select **Explore code & architecture**, load authorized branches and index one. Browse pinned source/symbols, search paths/identifiers, inspect Python module imports and review explicit coverage. Optional semantic retrieval creates bounded OpenAI vectors only with paid consent. Repository Q&A retrieves four source excerpts and rejects invalid path/line citations; interpretation still needs review. No index or AI workflow executes repository code.

Google/GitHub social sign-in reuses secure database sessions and requires owner-configured client credentials. Existing-email collisions require authenticated account linking. Password recovery/email verification are not implemented; configured contact notifications do not enable those separate flows. Account settings provide profile/workspace editing, initials avatars, a bounded JSON export and confirmed personal account deletion. The public contact form stores real submissions, with validation, spam/rate controls and 90-day retention. Optional Resend team notifications use a durable queue with bounded retries and idempotency; see [email setup](docs/contact-email.md).

See [exact OAuth/GitHub/provider configuration](docs/integrations.md), [architecture](docs/architecture.md) and [troubleshooting](docs/troubleshooting.md). Secret values belong in backend/hosting settings, never chat or frontend public variables.

## GitHub App setup

Create or use an owner-authorized GitHub App. Set callback URL `http://localhost:3000/api/github/callback` for local development (HTTPS frontend origin in production). Set its post-installation setup URL to frontend `/app/repositories`; authorize the account again after installing. Configure backend `/api/github/webhook` as the webhook URL; local webhooks require an owner-authorized HTTPS tunnel. Subscribe to pull requests, pushes, installation changes, and installation repository changes.

Permissions: metadata/read, contents/read, pull requests/read; organization members/read is required to verify organization administrator authority. Checks/write is optional and needed only when explicitly enabling advisory Check publication. Set `GITHUB_APP_ID`, `GITHUB_APP_SLUG`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_WEBHOOK_SECRET`, `GITHUB_PRIVATE_KEY_PATH`, and a random >=32-character `SESSION_SECRET` in `backend/.env`. Use a private key path outside Git. GitHub installation IDs are attached only after a verified user authorization; personal account ownership or active organization-admin membership is required. One installation cannot be attached to multiple Intervexa workspaces in this release.

Install the app on selected repositories, authorize your account, discover accessible repositories, connect one, sync its PRs, and create an analysis. Only exact base/head SHAs are analyzed. Ingestion supports at most 50 open PRs, 100 files and 500 KB diff metadata per PR. A changeset moving during ingestion is rejected.

Select two to ten PRs before starting a manual analysis. GitHub Checks are disabled by default: enable GITHUB_PUBLISH_CHECKS and opt in through repository policy before publication. Checks stay advisory.

## Analysis and verification

Next.js → authenticated FastAPI → PostgreSQL/SQLite persistent queue → GitHub snapshots → deterministic Python AST analysis → bounded pair hypotheses → reviewed targeted test → optional separate Linux runner → persisted evidence → advisory Checks.

Static pair selection scores `min(95, 35 + 20 × distinct evidence signals)`. Shared files and at least two shared changed identifiers are current signals. Python function signatures and dictionary return keys are compared; names are not a fully resolved call graph. Unsupported/omitted files are reported. Existing exact-revision contents are cached within a run; equivalent manually queued snapshots are deduplicated. Background work has three bounded attempts and a 10-minute timeout, with lease recovery and cancellation/stale checks. Repository policies bound pairs and retention.

Findings begin **suspected**. From a finding, provide a real Python unittest or explicitly request an AI draft, review it, then run a comparison through the separate runner. Reproduction requires baseline and both individual states to pass, then identical assertion failures in two combined runs. Baseline/import/environment failures, timeouts, missing runner, and merge conflicts are **inconclusive**. Passing combined tests are **not reproduced**. Full root-cause attribution and suggested fixes require human review.

The runner supports public repositories and Python stdlib tests only. Automatic AI generation requires unittest imports observed in pinned repository tests; unknown or unsupported frameworks require a reviewed manual test. See [runner setup](runner/README.md). Never execute repository code on the API host. This Windows workstation has no rootless Podman execution environment.

## BYOK

OpenAI and OpenRouter support authenticated connection tests and metadata-derived model selectors. Keys exist only in frontend/backend request memory. Only provider/model/token preferences are persisted. A refresh requires re-entering the key. No localStorage/sessionStorage, plaintext key column, shared paid credential, automatic provider switching, or default generation occurs. Generation sends bounded code excerpts only after explicit consent. The output token cap does not cap total billable input usage. Provider terms and quotas apply.

Adapters use [OpenAI model listing](https://developers.openai.com/api/reference/resources/models/methods/list), Responses with `store:false`, and [OpenRouter authenticated key inspection](https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key) plus model listing. Listing metadata does not guarantee model text-generation compatibility or remaining quota. Tests mock upstream HTTP; live validation requires a real supplied key.

## Validation

```powershell
npm run typecheck
npm run lint
npm test        # PR toolkit unit tests
npm run build
npm audit
Set-Location backend
..\.venv\Scripts\python -m ruff check app migrations tests
..\.venv\Scripts\python -m pytest -q
```

With both servers running, from root:

```powershell
npx playwright install chromium
npm run test:e2e
```

Browser tests create clearly identified local test accounts only, and use controlled HTTP fixtures for unavailable providers. They do not simulate successful live GitHub authorization. CI runs build, API/security/migration tests, and browser smoke tests.

## Security and current limitations

Argon2 passwords, hashed opaque database sessions, HTTP-only cookies, CSRF header checks, exact allowed origin, body limits, tenant authorization, parameterized ORM access, webhook HMAC/delivery deduplication, fixed provider/GitHub origins, provider error redaction, and audit events are implemented. Production refuses SQLite, missing session secret, or non-HTTPS origins. Keep proxy access logs off callback queries. In-memory request limits are per-process; use one process until a shared limiter is added.

This is **not a completed production SaaS**. Email verification/recovery, invitations/SSO, higher-order combinations, cross-language resolved contracts, SQL migration semantics, private-repository runner access, dependency installation, automatic causal attribution, and high-assurance hostile-code isolation remain unfinished. No SOC 2, penetration test, trademark clearance, domain availability, or uptime guarantee is claimed. Frontend/backend deployment, PostgreSQL readiness and live account/repository workflows are verified.

See [engineering status](docs/STATUS.md), [deployment and free-tier assessment](docs/deployment.md), and [brand guide](docs/brand-guidelines.md). Open [the live application](https://intervexa-three.vercel.app/login) and sign in with Google or GitHub. Both access the owner workspace after explicit linking. The backend and Supabase migrations are live; repository indexing and architecture work. Free services can cold start. Contact notifications are configured and one production message was confirmed delivered by Resend. Password recovery/email verification, live AI and isolated execution still require further implementation or infrastructure.

</details>

## Project map

```text
intervexa/
├── app/                      Next.js routes: public site, auth, workspace (/app)
├── components/               3D scene, graph explorer, repository switcher, settings
├── lib/                      Client utilities, API access and PR toolkit logic (devtools.ts)
├── tests/unit/               Unit tests for lib (npm test)
├── backend/
│   ├── app/intelligence.py   Pinned-source indexing, AST entities, module graph
│   ├── app/analyzer.py       PR contract comparison and pair scoring
│   ├── app/worker.py         Persistent queue worker with leases and retries
│   ├── app/github.py         GitHub App integration
│   ├── app/security.py       Passwords, sessions, CSRF and origin checks
│   ├── migrations/           Alembic migrations
│   └── tests/                API, security, analysis and 100-scenario suites
├── runner/                   Separate isolated test runner
├── e2e/                      Playwright browser workflows
├── docs/                     Architecture, status, integration and acceptance reports
└── .github/workflows/ci.yml  Build, API/security/migration and browser checks
```

## Creator

**Lingraj Malipatil** · [GitHub @Lingu17](https://github.com/Lingu17) · [LinkedIn](https://www.linkedin.com/in/lingraj-malipatil-a2735a241/)

This project demonstrates full-stack product work across 3D interfaces, static program analysis, GitHub App integration, background job reliability and account security. For a technical discussion, start with [`intelligence.py`](backend/app/intelligence.py), [`analyzer.py`](backend/app/analyzer.py) and the [real GitHub integration report](docs/github-integration-report.md).

---

<p align="center"><strong>Intervexa</strong><br />Every interaction. Verified.</p>
