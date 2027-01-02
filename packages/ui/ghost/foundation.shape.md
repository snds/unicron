---
for: Setting corner radius, control size, spacing, or touch targets.
materials:
  - docs/10-migrating-to-2.0.md
  - docs/02-tokens.md
---

## Usage

Corners grow with the size of the thing. Spacing sits on a 4 px grid.
Controls come in three heights.

## Rules

- Radius roles: `--radius-xs` 4 (checkbox, keycap, inline code),
  `--radius-control` 6 (inputs, rows, soft controls), `--radius-md` 8 (menus),
  `--radius-lg` 12 (cards, dialogs), `--radius-xl` 16 (the composer),
  `--radius-round` (buttons, tabs, chips, dots, avatars).
- Buttons, tabs, toggles, and chips are fully round, or `shape="soft"`: 6, and 8
  on a control 40 tall or more. An app picks one and uses it everywhere.
- Control heights: `--size-control-s` 28, `--size-control-m` 32,
  `--size-control-l` 40. Touch targets are at least 44 on phones.
- Spacing is a multiple of the 4 px unit, through the spacing scale.

- A person's photo or initials are round everywhere, and fill the control they
  sit in. The one exception is a photo that runs to the edges of a list row.
  Rounded squares are for things: icons, files, projects.

## Never

- Never use one radius for everything → the step that fits the size.
- Never use a 32 px or larger radius on a card or input → `--radius-lg` at most,
  `--radius-xl` for the composer only.
