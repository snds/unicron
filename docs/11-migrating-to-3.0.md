# 11 · Migrating an app to 3.0

3.0 rebuilds every colour from Radix palettes, unedited. Two things look different at once: "needs
you" is purple, and a message is a soft surface where it was a solid block. Shape, type, spacing,
motion and every component's props stay as they are.

**The short version**

1. Bump `@unicron/tokens` and `@unicron/ui` to 3.0.0 together.
2. Run `npx unicron-codemod colors <your source folder>` (add `--dry` to look first).
3. Give your theme its 14 slots, from your accent's Radix palette ([below](#your-theme-14-slots)).
4. Rerun `unicron-contrast <theme> --print-exceptions` and give each line its reason.
5. Look at your screens on both grounds, starting with anything that waits on a person.

---

## What the codemod does

It rewrites what has one right answer:

| Before | After |
|---|---|
| `bg-primary/90`, `bg-primary/85` (also `primary-fill`) | `bg-primary-fill-hover` |
| `bg-critical-fill/90`, `/85` | `bg-critical-fill-hover` |
| `bg-needs-you-fill/90`, `/85` | `bg-needs-you-fill-hover` |
| `var(--g-needs-you-fill)`, `var(--g-needs-you-on-fill)` | `var(--needs-you-fill)`, `var(--needs-you-on-fill)` |
| `text-needs-you-fill`, `color: var(--needs-you-fill)` | `text-needs-you-text`, `color: var(--needs-you-text)` |

It lists, with the line, what a person has to decide:

- **A solid `bg-needs-you-fill`.** Keep it on a button or a count. A message takes
  `bg-message-needs-you`, with `text-message-needs-you-ink` and `border-message-needs-you-edge`.
- **The old amber, `#F0B429`.** Use a needs-you role, or a warning role if something is wrong.
- **Three knobs that are gone:** `--c-status-orb-needs-you-edge`, `--c-indicator-attention-edge`
  and `--c-status-stack-needs-you-edge`. They drew an ink outline round the amber so it showed on
  white. Purple needs none.
- **A theme without the new slots.**

It is safe to run twice.

## Your theme: 14 slots

A theme had 10 slots. It now has 14: each ground gains `primary-fill-hover` and `primary-strong`.
Each slot is a step of your accent's palette:

| Slot | Step | Was |
|---|---|---|
| `primary-fill` | 9 | your accent. It can stay: it is the seed of the palette |
| `primary-fill-hover` | 10 | new. Hover and pressed were the fill at 90% and 85% |
| `primary-on-fill` | the ink Radix gives for 9 | usually white |
| `primary-text` | 11 | a colour solved by hand |
| `primary-strong` | 12 | new. Accent words under 16px |
| `primary-soft` | 3 | the fill with an alpha. It is solid now |
| `primary-display` | 11 | a colour solved by hand |

Get the palette one of two ways:

- **A named Radix palette.** All 31 ship as `@unicron/tokens/palettes/<name>.css`.
- **[Radix's generator](https://www.radix-ui.com/colors/custom)**, with your accent. Background
  `#101010` and gray `#808080` for graphite; background `#FFFFFF` and gray `#6A6C72` for stone.

Warpcore, Vale, Lockdown, Synapse and Fontface are done already: copy the file from
`apps/playground/src/app-themes/<app>.css`.

Use the steps as Radix gives them. When a pair misses its contrast floor, use another step or name
the miss in your exceptions file. Never edit the colour.

## What changed in the roles

- **Needs you is purple** (`#8E4EC6`), with white on it. Amber looked like a mild error. Yellow now
  means `warning` and nothing else.
- **Messages are soft.** New roles: `message-needs-you`, `message-critical`, `message-warning`,
  `message-info` and `message-success`, each with `-edge` and `-ink`. Toasts, banners, badges,
  accessories, `NeedsYou` and `AgentPrompt` use them. Buttons and counts stay solid.
- **`text-secondary` equals `text-body`.** Radix's step 11 is too light for supporting text, so both
  take step 12. If you told two lines apart by colour alone, use size or weight, or `text-label`.
- **`surface-raised` equals `surface-ground` on graphite.** A card is set apart by its hairline. If
  you drew a raised box with no edge, add `border-line-rule`.
- **Hairlines do not change.** They stay fainter than Radix's own border steps.
- **`ring` is `primary-mark`**, so a focus ring holds 3:1 on graphite too.
- **`attention` is a mark's colour now**, not a fill. Use `needs-you-fill` behind a label.
- **Unread dots are `secondary-live`**; count badges stay `info-fill`.
- **New:** `needs-you-text`, `warning-text` and the `-fill-hover` roles.
- **Toasts take a `tone`**: `neutral`, `info`, `success`, `warning`, `critical` or `needs-you`.
  `toast.success` and the others set it for you.

Every value is in [02 · Tokens](02-tokens.md).

## Palettes for your own roles

Every palette ships with 12 steps and 12 alpha steps, on both grounds. Import the ones you need and
point your own roles at them:

```css
@import "@unicron/tokens/palettes/teal.css";
:root, .light, .dark, [data-theme] { --calendar-travel: var(--teal-11); }
```

Components never read a step, only a role. What each step is for:
[02 · Tokens → Palettes](02-tokens.md#palettes).

## Contrast

The same tool and the same floors. Radix aims step 11 at Lc 60 on its own background, so some
coloured words on graphite land up to Lc 5 under the floor. The core names its own misses; your
file holds only your accent's.
