---
name: new-component
description: Add a shared UI component to libs/ui.
---

1. Create `libs/ui/src/components/<Name>/` with `<Name>.tsx`, `.module.css`, `.stories.tsx`. Stories are the tests:
   add `play` functions for behavior. Add `.test.tsx` only for what a story cannot show.
2. Use a Radix primitive if one fits. Follow `Button` as the example.
3. Add the export to `libs/ui/package.json`.
4. Check the Storybook accessibility panel.
