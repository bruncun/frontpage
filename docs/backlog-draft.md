# Backlog draft

Draft only. These become GitHub issues after you approve.

## Phase 1 (refined, three parallel sessions)

### 1. Feed parser (`libs/feed-parser`, `libs/domain`)

As a reader, I want any common feed to show correctly.

- [ ] RSS 2.0, Atom 1.0 and RSS 1.0/RDF give one normalized item type
- [ ] UTF-8, ISO-8859-1 and Windows-1252 decode correctly
- [ ] HTML entities in titles and descriptions are normalized
- [ ] Missing description, author or date does not fail
- [ ] ISO 8601, RFC 822/2822 and common non-standard dates parse
- [ ] Full content and summary are kept apart
- [ ] Bad XML gives a partial result where possible, else a clear error
- [ ] External XML entities are rejected
- [ ] Item IDs stay stable across fetches

Tests: saved fixtures for each case. Dependencies: none.

### 2. Design system base (`libs/ui`)

As a user, I want a consistent, accessible interface.

- [ ] Button, Dialog, DropdownMenu, TextField, Skeleton and visually hidden text, with stories and tests
- [ ] Light and dark themes pass AA contrast; replace the failing tertiary text color
- [ ] Inter and code fonts load without layout shift
- [ ] Visible focus and 44px touch targets

Dependencies: none.

### 3. Infrastructure and first deploy (`infra/`)

As the owner, I want an empty app online with cost control.

- [ ] Budget alarm exists before the first deploy
- [ ] Always-free limits and account plan are confirmed
- [ ] SST deploys the app; GitHub Actions uses OIDC, no stored keys
- [ ] JSON logs with 14-day retention and one error alarm
- [ ] A test function fetches the 19 sample feeds from AWS and reports failures

Dependencies: your AWS account and your approval for each deploy.

## Later (not refined)

One issue for each spec feature. Acceptance criteria come from `spec/core-requirements.md`.

Core: feed management; feed parsing (issue 1); content browsing; categories; read and unread;
article view; responsive design; feed errors; authentication; landing page; guest mode; data
persistence.
Stretch: bookmarks; search; OPML import and export; refresh and polling; performance; keyboard
navigation.
Design challenges: discovery and onboarding; digest (AI workflow); layouts.
Differentiators: accessibility-first; AI summarization.
