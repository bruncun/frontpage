# 7. AI summaries and model checking

Status: accepted. Refine in Phase 6.

## Weekly Highlights

`select items, summarize each, check each summary against its source, retry or drop, compose, publish`

- AWS Step Functions runs the steps. DynamoDB holds state and results.
- Visitors can request a summary of one article or a digest for one topic. Cache every result. Limit
  requests per session and per day. When the quota ends, show cached summaries.
- A `ModelProvider` interface hides the model. The live site uses a free tier (check limits and
  data-use terms). Never use a personal subscription to serve visitors.
- Feed content is untrusted: the model gets no tools that write or fetch, and output is sanitized.
- Keep a small fixed set of articles to evaluate summary quality when the prompt or model changes.

## Model checking with TLA-ts

An extra CI check, not a replacement for tests. Write each lifecycle as a union type and a pure
transition function, and check it in a `*.tla.ts` model:

- AI workflow: no unchecked summary is published, retries are bounded, the quota is not exceeded,
  nothing is published twice.
- Feed refresh: no duplicate items, backoff works.
- Read state: browser tabs converge.

TLA-ts is new. Review its setup instructions before you run any of them.
