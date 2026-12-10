---
for: Any screen, component, or pattern in an app built on Unicron.
materials:
  - docs/01-principles.md
  - docs/10-migrating-to-2.0.md
  - https://www.figma.com/design/nmLJwY8cugquuZqs8xyZr9
---

Unicron is Sean Sands' shared design system for Warpcore, Synapse, Vale,
Lockdown, and Fontface. Since 2.0 (2026-11-23) every app looks the same and
only the accent differs. This package is that shared look, written down for
agents. The tokens and components are its materials; this prose says why.

The look is a calm desk, not a terminal: close neutral layers, hairlines drawn
from the ink, one sans, soft corners that grow with the size of the thing,
and color only where it means something.

`DESIGN.md` at the repo root describes this look since 2.26; the Swiss
"Industrial Spec" of 1.0 (mono caps, `//`, padded numbers, square corners) is
retired everywhere, phone views included. Fill before line: chips, bubbles and
toggle tracks are washes with no outline.

## Rules

- Brand lives in tokens. Never hard-code a visual value; read a role.
- Compose before you create. A new need is first a pattern of existing
  components; it becomes a component only when it repeats and a person
  promotes it.
- An app owns only its 10 accent slots and roles only it understands.
- Behaviour follows the platform the app ships on.
