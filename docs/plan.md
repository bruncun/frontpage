# Frontpage: stack, workflow, roadmap and Session 1

## Context

The folder has the challenge specs, starter CSS and sample feeds. It has no application code. The goal is a deployed, full-stack feed reader that uses a professional product stack, with a team-like workflow and parallel work. Cost must stay in free tiers.

## Stack

| Area            | Choice                                                                               |
| --------------- | ------------------------------------------------------------------------------------ |
| App             | Next.js (App Router), TypeScript, pnpm, Nx monorepo                                  |
| API             | GraphQL Yoga in a Next.js route handler, Apollo Client, GraphQL Code Generator       |
| Data            | DynamoDB (DynamoDB Local in Docker for development)                                  |
| Auth            | Amazon Cognito                                                                       |
| Hosting         | SST on AWS (Lambda + CloudFront)                                                     |
| UI              | Radix primitives, **CSS Modules** with `starter/tokens.css` (no Tailwind), Storybook |
| Tests           | Jest, Testing Library, MSW; Playwright + axe for end-to-end and accessibility        |
| CI/CD           | GitHub Actions, AWS access through OIDC                                              |
| Analytics       | Google Analytics 4, only after consent                                               |
| Search          | MiniSearch behind a `SearchProvider` interface (no OpenSearch)                       |
| Differentiators | Accessibility-first, AI summarization with an agentic workflow                       |
| Model checking  | TLA-ts for the workflow state machines                                               |
| Not used        | Tailwind, OpenSearch                                                                 |

## AWS operations (low or no cost)

| Need               | Service                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| Logs               | CloudWatch Logs, structured JSON, 14-day retention                           |
| Metrics and alarms | CloudWatch alarms, SNS email                                                 |
| Traces             | X-Ray                                                                        |
| Config and secrets | SSM Parameter Store, standard tier (SST secrets). Not Secrets Manager (paid) |
| Scheduled refresh  | EventBridge Scheduler, SQS with a dead-letter queue, Lambda                  |
| Cost control       | AWS Budgets alarm, before the first deploy                                   |

**Hosting decision: stay on AWS, on the Paid plan** (or a legacy account), with a budget alarm. The six-month closure applies to the Free plan. Small charges are possible. Confirm the always-free limits of Lambda, DynamoDB, Cognito, CloudFront and Step Functions before the first deploy. If you do not accept any billing risk, the alternative is Cloudflare (Workers, D1, cron, Workers AI).

Not used because of cost: Secrets Manager, Route 53 zone, CloudWatch RUM and Synthetics.

## Workflow

Tracker: GitHub Issues + GitHub Projects.

`Backlog → Refinement → Ready → In progress → In review → QA → Done`

| Stage       | What happens                                                                                                                                           | Who                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| Refinement  | Issue gets user story, acceptance criteria, test notes, files or libs touched, dependencies                                                            | Claude drafts, you approve |
| Ready       | No open questions, no unfinished dependency                                                                                                            | you                        |
| In progress | One issue, one branch, one worktree, one Claude session                                                                                                | Claude                     |
| In review   | PR with template; CI green; review by a fresh session (`/code-review`); you merge                                                                      | Claude, you                |
| QA          | Preview stage for the PR (`sst deploy --stage pr-N`, removed on close), Playwright + axe, manual checklist: keyboard, screen reader, mobile, dark mode | Claude, you                |
| Done        | Criteria met, tests and stories added, docs updated                                                                                                    |                            |

Before the preview stages exist, QA runs locally.

### Automation (no API costs)

- **First choice:** Claude Desktop local scheduled task, hourly. It reads the board with `gh`, refines items in "Refinement", and starts items in "Ready" in a worktree. The app must be open and the computer awake. The form allows at most one run per hour. Permission prompts stop a run until you answer.
- Local tasks have no webhook trigger. If hourly is too slow: self-hosted GitHub Actions runner plus `claude -p`, triggered by issue labels. This uses your subscription limits now; Anthropic paused a planned change to that, so check again at setup.
- **Safety for a public repository:** run only for labels and actors that are yours, never for fork pull requests. Issue text from other people is not trusted input.
- You always approve "Ready" and merge.

## AI workflow (second differentiator)

**Weekly Highlights**, which can also be the digest design challenge:

`select items → summarize each → check each summary against its source → retry or drop → compose → publish`

- Orchestration: AWS Step Functions; state and results in DynamoDB.
- Visitors can also request a summary of one article, and a digest for one topic. Cache every result. Limits per session and per day.
- Feed content is untrusted: the model gets no tools that write or fetch, output is sanitized.
- Model: behind a `ModelProvider` interface. Live site: a free tier (Cloudflare Workers AI or Gemini; check limits and data-use terms). Development: a local model is possible. When the quota ends, show cached summaries.
- Do not use your Claude subscription to serve visitors. Anthropic does not permit third-party products to use subscription limits without approval.

## Model checking with TLA-ts

New tool (v0.0.21, MIT), so it is an extra CI check and not a replacement for tests. It only checks the given properties within small value ranges. Models in `*.tla.ts`:

- AI workflow: no unchecked summary is published, retries are bounded, quota is not exceeded, no double publish
- Feed refresh: no duplicate items, backoff works
- Read state: tabs converge

Do not run the install step in its `llms.txt` without a review.

## Parallel work

- Agree the contracts first: item types, GraphQL schema, DynamoDB access patterns. Then UI (with MSW mocks) and backend can proceed at the same time.
- Maximum 3 sessions at a time, on issues that do not touch the same files.
- Worktrees contain only tracked files, and `.gitignore` excludes `spec/`, `guidance/`, `AGENTS.md`, `CLAUDE.md`. Each issue carries its acceptance criteria, and each session reads the specs from the main folder by absolute path.
- Project setup is sequential. It must be merged before parallel work starts.

## Project structure (bulletproof-react, adapted to Nx)

```
apps/web/src/
  app/         routes and layouts only (thin)
  features/    auth, feeds, items, reader, search, digest, preferences
               each: components/ api/ hooks/ types/ (only what it needs)
  components/  shared app components
  lib/         configured clients (Apollo, analytics)
  testing/     MSW handlers, test utilities
libs/feed-parser   pure parsing
libs/domain        shared types and rules
libs/data          DynamoDB access
libs/graphql       schema and resolvers
libs/ai-workflow   steps, ModelProvider, *.tla.ts
libs/ui            Radix components, stories
infra/             SST
```

- Code flows one way: shared → features → app. A feature does not import another feature; `app/` combines them.
- Enforce with Nx module boundaries and ESLint `import/no-restricted-paths`. No barrel files inside features. Server-only code is marked `server-only`.

## Code quality gates

- TypeScript `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`
- ESLint: `typescript-eslint` strict type-checked, `jsx-a11y`, React hooks, Testing Library, Jest, Playwright; no `any`, no floating promises; limits on complexity and file size; zero warnings. Stylelint for CSS Modules (tokens, not raw values). Prettier.
- Knip (unused code and dependencies), coverage thresholds for libs, Lighthouse CI budgets, dependency audit, secret scan
- Husky + lint-staged before commit; the same checks in CI. Branch protection on `main`.

## Agent practices

- **Short context files.** Root `CLAUDE.md`/`AGENTS.md`: commands, architecture, rules, links. Detail goes in `.claude/rules/*.md` for each path, so a session loads only what applies. Today `.gitignore` excludes both root files: remove those two lines and write our own versions (specs stay excluded).
- **Decision records** in `docs/adr/`, so new sessions do not decide again.
- **Small issues**, one session each. Plan first for large ones. Start a new session for each issue; the issue and PR hold the state, not the chat.
- **Skills** for repeated work: refine issue, start issue, QA checklist, new component.
- **Hooks**: format and lint after edits; type check and related tests before a session stops; block edits to secrets and pushes to `main`.
- **Subagents**: broad code search, and an independent reviewer that did not write the code (plus `/code-review` and `/security-review`).
- **Feedback loops**: test first for libs; UI work is checked in the browser with screenshots.
- **Guardrails**: an agent does not disable a lint rule, weaken a test or add a dependency without a reason in the PR. Permission allow-list is narrow.
- Improve the rules when a review finds a repeated mistake.

## Security

- **SSRF** (user-supplied feed and OPML URLs): http/https only; block private, loopback and metadata addresses after DNS resolution and on each redirect; limits for size, time and redirects. Parser rejects external XML entities.
- **XSS:** sanitize feed HTML on the server with a maintained library; Content Security Policy.
- **Abuse:** GraphQL depth and cost limits, rate limits for guests, feed adds and AI requests; least-privilege IAM.

## Design before build

- **Data:** an ADR with the DynamoDB access patterns and keys before the API. Feed items are shared between users; read state and bookmarks are per user. Old items expire (TTL), but bookmarked items stay.
- **Guest:** reads shared cached feeds; guest state stays in the browser session. No guest accounts.
- **UI:** a short wireframe pass before Phase 2, including layout options and onboarding, because they affect the component structure.

## Other choices

- Zod for input validation, React Hook Form, TanStack Virtual, cursor pagination, Lucide icons, `next/font`, light and dark theme
- Pin Node to the latest version that Lambda and SST support (this machine has Node 26)
- Dependabot for dependency updates
- Client error reports go to our own endpoint and CloudWatch
- Privacy page, analytics consent, account deletion
- A small fixed set of articles to evaluate summary quality when the prompt or model changes

## Roadmap

| Phase | Work                                         | Parallel tracks                                                                                                                                                  |
| ----- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Repository, workspace, CI, board, contracts  | none                                                                                                                                                             |
| 1     | Foundation and first deploy of an empty app  | feed parser · design system and Storybook · AWS infrastructure, logging, deploy pipeline, test fetch of the 19 feeds from AWS (some sites block cloud addresses) |
| 2     | Guest dashboard                              | data and GraphQL API · dashboard UI on mocks                                                                                                                     |
| 3     | Accounts                                     | Cognito · feed and category management · read state                                                                                                              |
| 4     | Ship                                         | reader view · refresh and errors · landing page · basic search and two layouts (guest criteria) · production release                                             |
| 5     | Stretch                                      | bookmarks · search · OPML · keyboard shortcuts                                                                                                                   |
| 5b    | AI workflow                                  | TLA-ts model first · workflow and provider · summary UI                                                                                                          |
| 6     | Design challenges                            | ask design questions before each one                                                                                                                             |
| 7     | Accessibility differentiator and performance | accessibility also applies in all phases                                                                                                                         |

**First release (MVP):** Phases 0 to 4. The portfolio is usable there; later phases add to it.

## Session 1 (Phase 0)

1. The git root is now a parent folder, which holds other projects. Run `git init` in `frontpage-feed-reader-main`. Do not change the parent repository.
2. Nx workspace with the structure above (create a lib when its first code arrives). All code quality gates, Jest, Storybook, CSS Modules with the tokens. Agent context files, rules, hooks and the first ADRs.
3. CI workflow, PR template, issue template with Definition of Ready and Done.
4. Start the solution README from `README-template.md`. The current `README.md` (challenge text) is replaced only after you approve.
5. GitHub repository and Project board. I ask you to confirm the name and visibility before I create or push. The current token may need Projects permission.
6. Create and refine the Phase 1 issues.
7. Set up the scheduled task for refinement only. Add automatic development after it works well.
8. Copy this plan to `docs/plan.md`.
9. Make a backlog issue for each spec feature, with its acceptance criteria, so none is lost. Refine each one when its phase is near.

Phase 1 then starts as 3 parallel sessions. The parser scope: RSS 2.0, Atom 1.0, RDF; encodings; entities; missing fields; date formats; partial parse of bad XML; stable item IDs.

## Verification

- `pnpm nx run-many -t lint typecheck test build` passes, locally and in GitHub Actions
- The app and Storybook start and show the tokens in light and dark mode
- `git rev-parse --show-toplevel` shows the project folder
- The board has the workflow columns and the refined Phase 1 issues
