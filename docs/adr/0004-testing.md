# 4. Testing

Status: accepted.

## Rules

1. Each acceptance criterion has a test.
2. Test behavior, not implementation. Mock only the network.
3. A bug gets a failing test first.
4. The session that implements does not change the acceptance tests.
5. Coverage is the minimum, not the goal.

## Layers

| Layer                                                                    | Tool                           |
| ------------------------------------------------------------------------ | ------------------------------ |
| Pure logic: unit and property tests                                      | Vitest                         |
| Components: stories are tests, with interaction and accessibility checks | Storybook, Vitest browser mode |
| API: integration tests against DynamoDB Local                            | Vitest                         |
| Full journeys and async server components: few tests                     | Playwright, axe                |

Vitest replaces Jest, because Storybook 11 story tests need it and one runner is enough.

## Order of work

Outside-in for behavior (acceptance test and API contract first). Bottom-up for UI (components in
Storybook, then features).

## Later

Mutation tests (Stryker) on changed files, when the first library has logic.
