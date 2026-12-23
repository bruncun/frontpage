# Roadmap

Decisions are in [adr/](adr/). This file holds only the order of work.

| Phase | Work                                         | Parallel tracks                                                                      |
| ----- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| 0     | Repository, workspace, CI, board, gates      | none                                                                                 |
| 1     | Foundation and first deploy of an empty app  | feed parser, design system, infrastructure                                           |
| 2     | Guest dashboard                              | data and GraphQL API, dashboard UI on mocks                                          |
| 3     | Accounts                                     | Cognito, feed and category management, read state                                    |
| 4     | Ship                                         | reader view, refresh and errors, landing page, basic search and two layouts, release |
| 5     | Stretch                                      | bookmarks, search, OPML, keyboard shortcuts                                          |
| 6     | AI workflow and design challenges            | TLA-ts model first; ask design questions first                                       |
| 7     | Accessibility differentiator and performance | accessibility also applies in all phases                                             |

**First release:** Phases 0 to 4.

**Time budget:** about one week. Finish the first release before anything else. After it: AI summaries
and the accessibility pass, then stretch features and design challenges only if time remains. Keep
process work small, and add automation only when a manual step hurts.

## Before the work that needs it

- Data: an ADR with DynamoDB access patterns, before the API. Feed items are shared; read state and
  bookmarks are per user.
- Guest: reads shared cached feeds; state stays in the browser session.
- UI: a short wireframe pass before Phase 2.
- Security: block server-side requests to internal addresses (SSRF), sanitize feed HTML, limit
  GraphQL depth and request rates.
- AWS: budget alarm and account plan check before the first deploy.
