---
paths: ['apps/web/**']
---

- Keep `app/` thin: routes and layouts only. Logic goes in `features/<name>/`.
- A feature does not import another feature. Combine features in `app/`.
- No barrel files. Mark server-only modules with `import 'server-only'`.
- Test behavior through roles and labels. Mock the network with MSW.
