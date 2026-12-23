---
name: qa-checklist
description: Run QA on a pull request before the user merges it.
---

1. Run `pnpm board <issue> QA`, then `pnpm e2e`.
2. Check each acceptance criterion in the running app.
3. Check keyboard only, mobile width, light and dark mode, 200% zoom and reduced motion.
4. Ask the user to do the screen reader check.
5. Report pass, fail and not checked for each item.
