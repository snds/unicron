---
for: Any transition, animation, hover, press, or loading motion.
materials:
  - docs/09-motion.md
  - docs/02-tokens.md
---

## Usage

Mechanical by default: short, eased firmly to a stop. Motion confirms a state
change; it never entertains. How often a part is met decides how much motion
it may have.

## Rules

- Transform and opacity only, unless the part's contract gives a reason.
- 400 ms is the ceiling for any default, staggers included.
- No visible bounce on a control met many times a minute.
- Reduced motion loses movement, never information.
- Interrupted, a transition turns round from where it is.
- A press goes 1 px into the page. Nothing zooms, blurs, or glows.

## Never

- Never lift a card or button on hover → a color change.
- Never animate a menu opened from the keyboard → it appears.
