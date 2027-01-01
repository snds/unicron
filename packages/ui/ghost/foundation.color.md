---
for: "Using color for meaning: the accent, status, counts, labels, or charts."
materials:
  - docs/11-migrating-to-3.0.md
  - docs/02-tokens.md
---

## Usage

Color appears only where it means something: what needs you, what is
running, what failed, and the one main action. Each app's accent is its own
14 slots (`primary-*`, per ground); everything else is shared.

## Rules

- The accent marks the one main action, links, the selected item, and the
  person's own message. Never a section fill or a selection block.
- Status uses the five shared states: Needs you (`status-needs-you`, the
  purple), Working (`secondary-live`, the shared blue), Done, Failed, Idle.
  Each is a mark plus a word, never color alone.
- Count badges use `info-fill`; unread dots use `secondary-live`.
- A message (a toast, a banner, a needs-you block) takes its soft surface,
  edge, and ink (`message-*`). Never the full solid color.
- Every color is a Radix step. To fix contrast, change the step, never the
  color.
- Every pair passes the app's `unicron-contrast` run; each exception names its
  reason.

## Never

- Never color a thing for variety → the neutral layers and one accent.
- Never show status by color alone → its mark and word.
