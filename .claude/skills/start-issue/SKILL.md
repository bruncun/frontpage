---
name: start-issue
description: Start development on a GitHub issue that the user moved to Ready.
---

1. Read the issue with `gh issue view`. Stop if `pnpm board <number>` does not print `Ready`, or if it has open
   questions. Then run `pnpm board <number> "In progress"`.
2. Use one worktree and one branch `issue-<number>-<short-name>`.
3. Run `pnpm install`. Write tests first, then code.
4. Run `pnpm check`, `pnpm stylelint`, `pnpm knip`.
5. Open a pull request with the template. Put `Closes #<number>` in the body. Then run
   `pnpm board <number> "In review"`. Do not merge it.
