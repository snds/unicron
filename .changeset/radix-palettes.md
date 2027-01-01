---
"@unicron/tokens": major
"@unicron/ui": major
---

Every color now comes from a Radix palette, unedited. Needs-you is purple instead of amber, and toasts, banners, and other messages use a soft background instead of a solid one. All 31 named Radix palettes ship in light, dark, and alpha (`@unicron/tokens/palettes/<name>.css`). Borders stay as they were.

To move: run `npx unicron-codemod colors <dir>`, then give your theme its 14 slots (it had 10). Steps: docs/11-migrating-to-3.0.md.
