---
paths: ['**/*.css', '**/*.tsx']
---

- CSS Modules only. No Tailwind, no inline styles.
- Use tokens from `libs/ui/src/styles/tokens.css` for color, type, radius and shadow.
- WCAG 2.1 AA: visible focus, 44px touch targets, no information by color alone.
- `--color-text-tertiary` fails AA contrast for small text on the page background. Do not use it for text.
