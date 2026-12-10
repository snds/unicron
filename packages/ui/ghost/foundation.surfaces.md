---
for: Choosing a surface, fill, line, hover, selection, or elevation.
materials:
  - docs/10-migrating-to-2.0.md
  - docs/02-tokens.md
  - packages/tokens/tokens/semantic.json
  - packages/tokens/tokens/global.json
---

## Usage

Surfaces are near-neutral layers a few percent apart: `surface-sunken` at the
window edge and the sidebar, `surface-ground` for the page and the chat,
`surface-raised` for cards, the right panel, and the composer,
`surface-popover` for menus and dialogs. Lines, hover, and selected fills are
the ink at low opacity, so they work on any layer.

## Rules

- Hairlines are `line-rule`; inputs use `line-field`; stronger edges use
  `line-strong`. Never a fixed gray.
- Shadows only on things that float: `shadow-popover` for menus and popovers,
  `shadow-dialog` for dialogs. Panels and cards take a hairline.
- The frosted popover (`surface-popover-frost` under `--blur-frost`) is
  intended, for menus and floating bars only (Sean, 2026-12-10). Never frost a
  card, panel, or page.
- Light (stone) separates `surface-ground` and `surface-raised` with a
  hairline, not a tint.

## Never

- Never tint a ground blue-grey → the shared neutral layers.
- Never shadow a panel or card → a hairline.
