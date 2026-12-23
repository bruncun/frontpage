# 5. Quality gates

Status: accepted.

- Edit hook: format and lint the edited file.
- Commit hook (Husky, lint-staged): the same checks on all staged files. A fault found here costs
  seconds; a fault found in CI costs minutes and context.
- Stop hook: type check and tests.
- CI: all checks, `verify:gates` (sample faults must fail) and `ratchet` (quality numbers only
  improve, gate file changes are flagged).
- A session needs the user's approval to edit a gate file.
- A repeated review comment becomes a lint rule or a test.
