# 02 · Tokens

Source of truth: the JSON files in `packages/tokens/tokens/`, in the
[DTCG](https://tr.designtokens.org/format/) format. `pnpm tokens:build` writes
`packages/tokens/dist/tokens.css`, `dist/plain.css` ([Plain CSS](#plain-css-for-a-page-with-no-tailwind))
and `dist/tokens.json`. Nothing reads the JSON directly at runtime; everything reads the CSS custom
properties.

Every colour starts as a step of a Radix palette ([Palettes](#palettes)). The type and size values
are Figma's, kept as a snapshot in `packages/tokens/tokens/figma/`. `pnpm test` fails if a built
value differs from it, unless the value is on the list of colours Figma has yet to take
([Figma parity](#figma-parity)).

## Two axes

A screen has a **theme** and a **ground**. They are set apart, on the page's root:

| Axis | Values | How it is set |
|---|---|---|
| Theme | Unicron's own default, or an app's theme | nothing for the default; `data-theme="<app>"` for an app's theme, which the app declares in its own layer |
| Ground | graphite (dark), stone (light) | the `dark` class for graphite; nothing, or `light`, for stone |

```html
<html class="dark">                     <!-- the Unicron default on graphite -->
<html>                                  <!-- the Unicron default on stone -->
<html data-theme="vale" class="dark">   <!-- Vale's own theme on graphite, once Vale declares it -->
```

**No app's theme lives in the core** ([principle 1](01-principles.md)).
The core ships one generic default theme, solved so that every pair the contrast gate measures
clears its floor. Each app declares its own 14 accent slots in its own layer, under its own
`[data-theme]`, and measures them with the contrast tool this package ships
([05 · Consuming → Declare your app's theme](05-consuming.md#3a-declare-your-apps-theme)). An app
sets `data-theme` once, in its HTML, and toggles `dark` as it always did (`next-themes` with
`attribute="class"` does this). A component never sets either.

A theme declares one thing: its **primary**, the app's identity, as seven accent slots on each
ground. Every other colour (surfaces, lines, text, live work, status, "needs you") is shared, so
two apps differ by their accent alone.

| Theme | Primary | `primary-fill` on graphite, stone | Where it lives |
|---|---|---|---|
| Unicron default | quiet slate blue | `#4778B5`, `#255B9C` | `packages/tokens/tokens/global.json` |
| Warpcore | indigo | `#5B54E8`, `#4F46E5` | Warpcore's layer; the playground's copy is `apps/playground/src/app-themes/warpcore.*` |
| Vale | Japanese indigo | `#27728F`, `#186683` | Vale's layer; `app-themes/vale.*` |
| Lockdown | bronze | `#8A6A5E`, `#7D5E54` | Lockdown's layer; `app-themes/lockdown.*` |
| Synapse | magenta | `#B42A72`, `#A8226A` | Synapse's layer; `app-themes/synapse.*` |
| Fontface | teal | `#0F766E`, `#0F766E` | Fontface's layer; `app-themes/fontface.*` |

Each app's theme is two modes of Figma's `Unicron / Theme`, one per ground. Figma has no `Default`
mode, so the default theme's accent is not compared with it ([Figma parity](#figma-parity)).

**Nesting.** Either axis can also be set on a box inside the page: a `dark` or `light` box, a
`data-theme` box, or both on one element. A box takes the ground of its nearest `dark` or `light`
box.

- A `dark` or `light` box nests to any depth: it declares the roles itself.
- A `data-theme` box with no ground class of its own finds its nearest ground by selector, up to
  three dark boxes deep: a page, a box and a box again (`dark`, `light`, `dark`, `light`, `dark`).
  `@unicron/ui`'s `dark:` variant reaches as far. Deeper than that, the themed box takes the light
  values: give it its own `dark` or `light` class. The core declares no `[data-theme="…"]` block
  of its own, but both ground blocks still match `[data-theme]`, so an app's theme box re-reads
  its slots on either ground.

## Tiers and files

| Tier | File | CSS prefix | Holds | Example |
|---|---|---|---|---|
| 1 Global | `global.json` | `--g-` | Raw values: the 14 accent slots (the Unicron default), the shared neutrals, status and count colours (`base`), labels and charts, the shared needs-you, critical and scrim colours, the twelve swatches, sizes, strokes, the radius scale, shadows and blur, durations, easing, and font stacks | `--g-base-surface-ground-stone: #FFFFFF` |
| 1 Palettes | `palettes/*.json` | `--<name>-` | Every palette, 12 steps and 12 alpha steps per ground, one CSS file each (`dist/palettes/<name>.css`). Opt in by import; nothing in the core reads them at runtime | `--violet-9: #6E56CF` |
| 1, an app's theme | the app's own layer | `--g-theme-` | The same 14 accent slots, with the app's values (not in this package) | `[data-theme="vale"] { --g-theme-stone-primary-fill: #186683 }` |
| 2 Semantic | `semantic.json` | `--` | Roles. Figma's theme roles, plus the shadcn/ui and sidebar contracts as aliases of them. Light = `$value`; dark = `$extensions["unicron.modes"].dark` | `--surface-ground: var(--g-base-surface-ground-stone)` / `.dark { --surface-ground: var(--g-base-surface-ground-graphite) }` |
| Type roles | `type.json` | `--type-` | 32 text styles, five variables each | `--type-body-size: 0.9375rem` |
| 3 Component | `component.json` and `component/<area>.json` | `--c-` | Knobs the core primitives read; they alias tier 2 or hold per-component sizes | `--c-scrim-sheet: 0.5` (graphite) |

The theme axis lives in tier 1 and the ground axis in tier 2. Tier 3 follows tier 2 through `var()`.

## Naming

- The CSS name is the tier prefix plus the JSON path joined with `-`: `theme.stone.primary-fill` in
  `global.json` → `--g-theme-stone-primary-fill`; `scrim.sheet` in `component.json` → `--c-scrim-sheet`.
- A canonical role is named as in Figma, with the slash as a dash: `surface/ground` →
  `--surface-ground`, `primary/on-fill` → `--primary-on-fill`.
- The shadcn names stay (`background`, `muted-foreground`, `ring`, …), so a shadcn component and
  every existing class keep working.
- References use DTCG syntax: `{theme.stone.primary-fill}`, `{text-body}`, `{scrim.sheet}`. The builder
  resolves them to `var(--…)` so the cascade stays live.

## Theme slots (tier 1)

A slot is one accent colour, for one theme, on one ground. There are 7 per ground, so 14 per
theme. `global.json` holds the Unicron default, so every slot exists with no `data-theme`; each
says in its `$description` which step it is, and that it is not in Figma yet. An app's
layer declares all 14 again, as raw values, under its own `[data-theme]`. `dist/tokens.json` lists
the 14 names (`themeSlots`).

| Slot | Radix step | Read by the role | Unicron default, graphite | Unicron default, stone |
|---|---|---|---|---|
| `primary-fill` | 9 | `primary-fill` | `#4778B5` | `#255B9C` |
| `primary-fill-hover` | 10 | `primary-fill-hover` | `#3A6BA7` | `#144C8B` |
| `primary-on-fill` | the generator's ink for 9 | `primary-on-fill` | `#FFFFFF` | `#FFFFFF` |
| `primary-text` | 11 | `primary-text` | `#8DBCF7` | `#3369AB` |
| `primary-strong` | 12 | `small-primary` | `#D2E8FF` | `#1F3755` |
| `primary-soft` | 3 | `primary-soft` | `#142740` | `#EBF3FE` |
| `primary-display` | 11 | `primary-display` | `#8DBCF7` | `#3369AB` |

The CSS names are `--g-theme-graphite-<slot>` and `--g-theme-stone-<slot>`. Only tier 2 reads a
slot. `primary-soft` is solid. Where a tint has to show what is under it, use the palette's alpha
step 3.

In `dist/tokens.css` the order is: `:root { …tier 1, with the default slots… }`, then the type
roles, then tiers 2 and 3. There is no `[data-theme="<app>"]` block.

## Palettes

Every colour in the system is a step of a Radix palette, unedited. Contrast is met by choosing the
step, never by changing a colour (Sean, 2026-12-31). The one exception is the lines: they keep
Unicron's own values, which are fainter than Radix's steps 6 and 7.

**What ships**

- **The 31 named Radix palettes**, from `gray` and `mauve` to `sky`, equal to `@radix-ui/colors` 3.0.0.
- **Unicron's own**, made by [Radix's generator](https://www.radix-ui.com/colors/custom) from
  the system's seeds: `neutral`, `accent` (the default theme), `info`, `success`, `warning`,
  `critical`, and one for each swatch, label and chart series.

Each has 12 steps and 12 alpha steps, on both grounds. Import the ones you need:

```css
@import "@unicron/tokens/palettes/violet.css";
/* --violet-1 … --violet-12, --violet-a1 … --violet-a12; they follow the ground */
```

A palette is for an app's own roles and theme. **A component never reads a step**: it reads a role,
and the token lint refuses a step in `packages/ui/src`.

**What each step is for.** The semantic roles follow Radix's groups:

| Steps | Group | Roles that read it |
|---|---|---|
| 1, 2 | Backgrounds | 1: `surface-sunken` on graphite. 2: `surface-ground` and `surface-raised` on graphite, `surface-sunken` on stone |
| 3, 4, 5 | Interactive parts | 3: `surface-popover` on graphite, every soft surface (`primary-soft`, `critical-soft`, `message-*`). Alpha 2 and 3 on both grounds: `surface-hover`, `surface-selected`. `surface-quiet` and `surface-quiet-strong` are 2 and 3 on graphite, 3 and 4 on stone |
| 6, 7, 8 | Borders | 6: a message's edge (`message-*-edge`). The neutral lines are Unicron's own |
| 9, 10 | Solids | 9: every `*-fill`. 10: every `*-fill-hover` |
| 11, 12 | Text | 11: coloured words, marks and labels. 12: `text-body`, `text-secondary`, a message's ink, coloured words under 16px |

`scripts/palettes.mjs --check` holds the named palettes to Radix's package and each role to its step.

## Roles (tier 2)

### Figma's roles

Each has one value for stone (light) and one for graphite (dark). Only the `primary-*` roles and
`small-primary` read a theme slot; the rest are the same in every app. Every one is a Tailwind colour under its own
name, so the class is the utility prefix plus the role: `bg-surface-ground`, `text-text-label`,
`border-line-rule`.

**Surfaces.** On graphite a popover is lighter than the page. The page and a raised surface share
one step, so a hairline sets them apart. On stone the ground, raised and popover
surfaces are all white, so a hairline or a shadow sets them apart. The greys carry no hue.

| Role | Graphite | Stone | Use |
|---|---|---|---|
| `surface-sunken` | `#101010` | `#F9F9FB` | A step below the page: the sidebar, the track of a segmented toggle, a group of rows |
| `surface-ground` | `#191919` | `#FFFFFF` | The page: the chat, the main content |
| `surface-raised` | `#191919` | `#FFFFFF` | Fields, cards, the composer, the tab bar |
| `surface-popover` | `#222222` | `#FFFFFF` | Solid layers: dialogs, a select's list |
| `surface-popover-frost` | popover at 72% | popover at 72% | Menus, over a blur ([Elevation and frost](#elevation-and-frost)) |
| `surface-hover` | neutral alpha 2, `#F6F6F60A` | neutral alpha 2, `#00005506` | A row under the pointer |
| `surface-selected` | neutral alpha 3, `#F6F6F614` | neutral alpha 3, `#00104010` | A selected or pressed row |
| `surface-quiet` | neutral alpha 2, `#F6F6F60A` | neutral alpha 3, `#00104010` | A small neutral control at rest: a chip, a filter token, a quiet button, a group header. Hover on a see-through control; a highlighted menu item |
| `surface-quiet-strong` | neutral alpha 3, `#F6F6F614` | neutral alpha 4, `#000B3618` | That control under the pointer or pressed; a selected tab; the current menu item; a person's chat bubble; a plain icon tile |
| `surface-scrim` | black | `#141618` at 64% | The dim behind sheets, dialogs and menus ([Scrim](#scrim)) |

**Lines and text**

| Role | Graphite | Stone | Use |
|---|---|---|---|
| `line-rule` | `#EDEDED14` | `#1A1B1E14` | Hairlines and 1px borders; the empty part of a progress bar |
| `line-strong` | `#EDEDED24` | `#1A1B1E24` | A stronger hairline: a ghost count, a meter's track, the rule in the Settings location |
| `line-grid-dot` | `#EDEDED24` | `#1A1B1E24` | The dot grid; a sheet's grabber |
| `text-body` | `#EEEEEE` | `#1F2024` | Main text, and icons by default. Step 12. APCA Lc 90 on the ground |
| `text-secondary` | `#EEEEEE` | `#1F2024` | Supporting text: helper lines, descriptions. Step 12 too, because step 11 misses Lc 75: size and weight set it apart from body |
| `text-label` | `#B4B4B4` | `#62646A` | Labels, meta, overlines, counts, placeholders. Step 11. Lc 60 |
| `text-faint` | `#6E6E6E` | `#8B8E95` | Only a disabled control's words and decoration, which WCAG exempts. Step 9. Never something a person reads to act: a count, a hint or a placeholder takes `text-label` |

**Identity**

| Role | Use |
|---|---|
| `primary-fill` | The identity as a fill that holds a label: the one primary action, a switch that is on, the app mark. A mark with no words takes `primary-mark`; a focus border, `line-focus` |
| `primary-fill-hover` | The same fill under the pointer or a press |
| `primary-on-fill` | Text and icons on `primary-fill`. Lc 75 |
| `primary-text` | The identity as small text, an icon on `primary-soft`, or the bar on a selected row. Lc 60 |
| `primary-soft` | The quiet identity tint: the current tab in a phone's tab bar, the current rail item, a chosen option card |
| `primary-display` | The identity as large type, 36px and up only. Lc 45 |

**Live, status and counts**

| Role | Graphite | Stone | Use |
|---|---|---|---|
| `secondary-live` | `#73B7FF` | `#0E75CF` | Live activity and agents: live status, the filled part of a live progress bar. Also the unread dot. The same blue in every app |
| `secondary-soft` | `#0B2847` | `#EAF3FD` | The live hue as a soft surface |
| `status-done`, `status-working`, `status-failed`, `status-idle` | `#5CD298`, `#73B7FF`, `#FF9083`, `#B4B4B4` | `#207E4F`, `#0E75CF`, `#CB322E`, `#62646A` | A status mark and its word, all step 11. In a row the word takes its `-word` role. The word never shows without its mark |
| `status-done-word`, `status-working-word`, `status-failed-word`, `status-warning-word` | `#5CD298`, `#73B7FF`, `#FF9083`, `#FFCC4C` | `#006E40`, `#0066BF`, `#A50008`, `#463A20` | The word alone, in a row: 4.5:1 or more on the sunken ground, and under the hover and selected fills. Step 10 on stone (12 for the yellow), 11 on graphite. The mark beside it keeps its own role. `status-needs-you-word` is an alias of `needs-you-text`, which passes there already |
| `status-needs-you` | an alias of `needs-you-text` | the same | The fifth status, so all five share a family of names |
| `needs-you-fill`, `needs-you-fill-hover`, `needs-you-on-fill` | `#8E4EC6`, `#9A5CD0`, white | `#8E4EC6`, `#8347B9`, white | The purple that means "this waits on you", as a solid: the one action in a needs-you message, and its count |
| `needs-you-text` | `#D19DFF` | `#8145B5` | The same purple as a mark or words |
| `info-fill`, `info-on-fill` | `#2870BD`, white | `#0D74CE`, white | Count badges |
| `severity-concerning-fill`, `-on-fill` | `#FFC53D`, `#2B2009` | `#FFCA2F`, `#2B2009` | A count that says something is going wrong |
| `severity-urgent-fill`, `-on-fill` | `#BE2323`, white | `#B7191C`, white | A count that says something is broken now |
| `critical-fill`, `critical-fill-hover`, `critical-on-fill` | `#BE2323`, `#A12925`, white | `#B7191C`, `#A50008`, white | Error as a fill that holds a label: the destructive button. An error border takes `line-invalid` |
| `critical-text` | `#FF9083` | `#CB322E` | Error text |
| `warning-text` | `#FFCC4C` | `#9B6F00` | A warning as a mark or words |
| `critical-soft` | `#410A09` | `#FEECE9` | The wash behind a removed line and a critical tile |

**Messages.** A toast, a banner, a strip or a needs-you block is a soft surface with its own edge
and ink, never the solid fill (Sean, 2026-12-31). Each kind has three roles: the surface (step 3),
`-edge` (step 6) and `-ink` (step 12).

| Role | Graphite: surface, edge, ink | Stone: surface, edge, ink | For |
|---|---|---|---|
| `message-needs-you` | `#301C3B`, `#54346B`, `#ECD9FA` | `#F7EDFE`, `#E0C4F4`, `#402060` | Work that waits on the person. At most one per screen |
| `message-critical` | `#410A09`, `#7F0F11`, `#FFCEC6` | `#FEECE9`, `#FBBFB7`, `#631B17` | Something is broken |
| `message-warning` | `#2C220C`, `#554112`, `#FEE7BA` | `#FFF2C3`, `#FCD27A`, `#463A20` | Something is going wrong |
| `message-info` | `#0B2847`, `#154D87`, `#C9E3FF` | `#EAF3FD`, `#B7D5F9`, `#0D355C` | News, and live work |
| `message-success` | `#192A21`, `#28573F`, `#B8F0D0` | `#E7F6EC`, `#B2DCC1`, `#213A2B` | Something worked |

The mark in a message takes step 11: `needs-you-text`, `critical-text`, `warning-text`,
`secondary-live` and `success-foreground`. A button in it may be solid.

**Labels, charts and codes**

| Role | Use |
|---|---|
| `label-red` … `label-gray` | Twelve named colours for a tag, a calendar or a folder: red, orange, amber, green, teal, sky, blue, indigo, purple, pink, brown and gray. Never a status. 3:1 or more on every row: step 9, but 11 for gray, and for indigo and purple on graphite |
| `viz-series-1` … `viz-series-8`, `viz-other` | The series of a chart, in this order, and everything left over. The same in every app: the accent never colours data |
| `viz-seq-1` … `viz-seq-7` | A ramp for one measure, low to high |
| `viz-div-neg-3` … `viz-div-mid` … `viz-div-pos-3` | A ramp with a middle: below it blue, above it orange |
| `viz-grid`, `viz-axis`, `viz-ink`, `viz-focus` | A chart's grid lines, axes, labels, and the item in focus. Set a chart's labels in weight 500: they are small, and their ink is body's |
| `qr-plate`, `qr-module` | A QR code's light square and dark modules, the same on both grounds so a camera can read them |

### Roles for edges, marks and small text

| Role | Value | Tailwind | Use |
|---|---|---|---|
| `line-field` | `#EDEDED24`, `#1A1B1E24` | `border-line-field`; `input` is its alias | A field's resting border, 1px |
| `line-focus` | `primary-fill` on stone, `primary-text` on graphite | `border-line-focus`, `inset-ring-line-focus` | A field's 2px focus border, and the focus edge of a button, switch or checkbox that draws one: 3:1 or more |
| `line-invalid` | `critical-fill` on stone, `critical-text` on graphite | `inset-ring-line-invalid` | An error border or edge: an invalid field, button, switch or checkbox; a critical Banner's, Badge's or Accessory's edge. 3:1 or more |
| `primary-mark` | `primary-fill` on stone, `primary-text` on graphite | `bg-primary-mark` | The identity as a mark with no words: the tab indicator, the edge of a selected Item or table row, a dot. Lc 30 or more |
| `small-label` | `text-body`'s step, 12 | `text-small-label` | Label text under 16px where an app holds small text to Lc 75 and 4.5:1 |
| `small-primary`, `small-critical`, `small-live` | step 12 of the accent, `critical` and `info` | `text-small-primary` … | The identity, error and live colours as text under 16px, held to Lc 75 and 4.5:1 |

Each is held by `scripts/check.mjs` and measured by the contrast gate. On graphite the identity
and critical fills are mid-tones, dark enough to hold a white label but under Lc 30 and 3:1
against the dark surfaces. So on graphite a mark, a focus border and an error border take the
text colour, which clears both; a fill that holds a label stays the fill, and its label carries it.
Of these, only `line-field` is a Figma variable.

Two names to keep apart. `text-text-secondary` is Figma's secondary **text**. `bg-secondary` and
`text-secondary` are the shadcn neutral **fill**, an alias of `surface-raised`. And
`secondary-live` is the live colour, not that fill.

### State and diff roles

Hover and pressed on a control are `surface-quiet` and `surface-quiet-strong` under a state's name.
A row takes `surface-hover` and `surface-selected`, one step lighter on stone, so the coloured words
in it stay readable. The diff washes exist only in code.

| Role | Value | Tailwind | Use |
|---|---|---|---|
| `state-hover` | `surface-quiet`, over whatever is underneath | `bg-state-hover` | Hover on a neutral or transparent control |
| `state-pressed` | `surface-quiet-strong` | `bg-state-pressed` | Pressed |
| `diff-added` | a neutral wash of `text-body` in `surface-ground`: 8% on graphite, 3% on stone | `bg-diff-added`, `bg-(--c-diff-added)` | The wash behind an added line, the same rule in every theme. On stone 3% keeps body text on it at Lc 90. The `+` mark always shows |
| `diff-removed` | `critical-soft` | `bg-diff-removed` | The wash behind a removed line. The `−` mark always shows |

A solid fill (`primary-fill`, `critical-fill`, `needs-you-fill`) takes its `-fill-hover` role, step
10, for hover and pressed alike. Radix has two solid steps, so a press shows by the control going
down, not by a third colour. Focus is one 2px `--ring` outline, 2px clear; disabled is 50%; loading keeps the label
and shows a spinner.

Selected is never a solid. A List Row, a Task Row and a Nav Item take `surface-selected` with a 2px
bar in `primary-text`, set in from the row's start edge. The tab bar and the rail tint the current item
with `primary-soft`. An `Item` and a table row take `primary-soft` with a 2px `primary-mark` edge.

Every floor holds in every state: a state that takes text under its floor is a miss, listed and
flagged, never a lower floor.

### The shadcn contract, as aliases

Every shadcn name makes its Tailwind class and points at a Figma role. `scripts/check.mjs` pins each line of this table.

| Role (Tailwind class) | Reads |
|---|---|
| `background` (`bg-background`) | `surface-ground` |
| `foreground`, `card-foreground`, `popover-foreground`, `accent-foreground`, `secondary-foreground` | `text-body` |
| `card`, `muted`, `secondary` | `surface-raised` |
| `popover` | `surface-popover` |
| `accent` | `surface-quiet`: the hover and highlight fill |
| `support-foreground` | `text-secondary` |
| `muted-foreground`, `muted-foreground-on-fill` | `text-label` |
| `faint-foreground` | `text-faint` |
| `primary` / `primary-foreground` | `primary-fill` / `primary-on-fill` |
| `border` | `line-rule` |
| `input` | `line-field`: a field's resting border |
| `ring` | `primary-mark`: focus is a solid 2px outline in the accent, offset 2px |
| `destructive` | `critical-text` |
| `protected` / `protected-foreground` | `text-body` / `surface-ground` |
| `sidebar` | `surface-sunken` |
| `sidebar-foreground` | `text-secondary` |
| `sidebar-accent` / `sidebar-accent-foreground` | `surface-selected` / `text-body` |
| `sidebar-border`, `sidebar-ring` | `line-rule`, `ring` |
| `sidebar-primary` / `sidebar-primary-foreground` | `primary` / `primary-foreground` |

**`primary` is the app's colour**, for the one primary action of a screen. For the strongest ink,
use `text-foreground` or `bg-foreground`.

### Status roles

| Role | Means | Fill (`bg-*`) | Text (`text-*-foreground`) | Wash (`bg-*-surface`) |
|---|---|---|---|---|
| `running` | working now | `status-working` | `status-working` | `message-info` |
| `attention` | waiting on the person | `needs-you-text`, a mark with no words | `needs-you-text` | `message-needs-you` |
| `success` | done, worked | `status-done` | `status-done` | `message-success` |
| `warning` | something is wrong | `severity-concerning-fill`, under `warning-foreground` | `warning-text` | `message-warning` |
| `info` | for your information | `info-fill`, under `info-foreground` | `secondary-live` | `message-info` |

- Every status reads a shared role, so it looks the same in every app: `running` and `success` read
  the status roles, `attention` reads `needs-you`, `warning` reads `severity-concerning`, and `info`
  reads `info`.
- `attention` is not `warning`. `warning` says something is wrong; `attention` says the person is
  needed. Failed is `destructive`.
- Colour is never the only cue. A status also differs by shape or motion (`StatusOrb`).
- Purple carries no alert meaning, so it never reads as a mild error. Yellow is now only `warning`.

### Swatches

Twelve colours for things a person colours: a calendar, a note, a label, a persona, a kind in a
graph (build contract 5.1b #55). Not in Figma; the same in every app.

| Role | Tailwind | Hue | Stone | Graphite |
|---|---|---|---|---|
| `swatch-01` | `bg-swatch-01`, `text-swatch-01` | red | `#B84D49` | `#FA9B93` |
| `swatch-02` | `bg-swatch-02` | orange | `#B55E07` | `#FEA668` |
| `swatch-03` | `bg-swatch-03` | ochre | `#987205` | `#E9C16E` |
| `swatch-04` | `bg-swatch-04` | olive | `#707900` | `#BDC968` |
| `swatch-05` | `bg-swatch-05` | green | `#297F32` | `#7FCD82` |
| `swatch-06` | `bg-swatch-06` | jade | `#007F68` | `#45D6B5` |
| `swatch-07` | `bg-swatch-07` | teal | `#007E89` | `#1ED1E1` |
| `swatch-08` | `bg-swatch-08` | azure | `#0076A8` | `#55C4FE` |
| `swatch-09` | `bg-swatch-09` | blue | `#4567B7` | `#94B5FB` |
| `swatch-10` | `bg-swatch-10` | violet | `#6D54A8` | `#BCA8F9` |
| `swatch-11` | `bg-swatch-11` | plum | `#8E4B92` | `#E39CE6` |
| `swatch-12` | `bg-swatch-12` | rose | `#AE4B77` | `#FA96BE` |

- **How they were made.** Each is step 11 of its own Radix-generated palette, whose seed is the
  swatch's 2.x colour. The seeds are 30° apart in OKLCH, starting at the system's red. The full
  palettes ship too (`palettes/swatch-<hue>.css`).
- **Where they come from.** Tier 1 holds one hex per ground, named by hue:
  `swatch.<hue>.{stone,graphite}` → `--g-swatch-red-stone`. Tier 2 numbers them: `swatch-01`
  reads the stone value in light and the graphite value in dark.
- **How they are held.** `scripts/recipes/foundation.mjs` gates each swatch as text (Lc 60) on the
  ground and on a raised surface, and as a mark (Lc 30) on `primary-soft` (a current nav item, a
  selected row) and under the hover and pressed washes. The few words just under Lc 60 are named
  exceptions. `scripts/check.mjs` holds neighbours apart (ΔEOK 0.05 or more, so no two read as one
  at a glance). It also notes any swatch close to the needs-you purple: violet, plum and blue.
- **Use.** A 2px bar (a calendar event), a 2px edge (`edge-t` with `--edge-color`), an 8px square
  beside a name, the tint of an `IconTile`. A swatch holds as words too, where an app needs that. It is never a fill behind
  text and never a status: the meaning of a swatch is the person's, so the name always shows
  beside it. A thing with no colour takes the neutral bar (`line-rule`) and no square.
- **Mapping is the app's.** A calendar's server colour maps to the nearest swatch by OKLCH hue;
  past twelve the swatches repeat. The red of the set sits by `critical` (on graphite they read
  alike); it marks a person's calendar, never an error.

## How the two axes resolve

A custom property keeps the value it computed on the element that declared it. So
`--background: var(--surface-ground)`, declared once on `:root`, would stay the root's colour
inside a `.dark` box. The build therefore writes:

- every colour of tiers 2 and 3 in **both** ground blocks, even when its expression is the same
  in both (an alias has to be declared again wherever its target changes);
- both ground blocks on `[data-theme]` as well, so a themed box re-reads its slots on the ground
  it sits on. The dark block reaches a themed box whose nearest ground box is `.dark`, three dark
  boxes deep.

```css
:root, .light, [data-theme] { /* tiers 2 and 3, stone */ }
.dark,
.dark [data-theme]:not(.light):not(.dark .light *),
.dark .light .dark [data-theme]:not(.light):not(.dark .light .dark .light *),
.dark .light .dark .light .dark [data-theme]:not(.light):not(.dark .light .dark .light .dark .light *)
                            { /* tiers 2 and 3, graphite */ }
```

`scripts/build.mjs` writes the dark selector (`GROUND_DEPTH`), `scripts/check.mjs` pins it, and
the playground's browser checks (`apps/playground/tests/foundations.spec.ts`) put themed boxes at
every depth in a real browser.

An app that re-points a core role in its own layer (`--sidebar: var(--surface-chrome)`) and also
nests themed boxes repeats the re-point on `[data-theme]`
([App extension layer](#app-extension-layer)).

## Plain CSS, for a page with no Tailwind

`@unicron/tokens/plain.css` (`dist/plain.css`) is the same set of custom properties as
`tokens.css`, every tier on both grounds, for a page that has no Tailwind and may load nothing it
does not own: Lockdown's in-page extension frames (build contract 5.1b #54).

- **Flat.** Rules of custom properties only, on the same selectors as `tokens.css`. No `@theme`,
  no nested rule, no `@import`, no `url()`, no font file. A page whose policy is only
  `style-src 'self'` can link it from its own origin.
- **By the roles' own names.** `var(--surface-raised)`, `var(--text-body)`, `var(--swatch-03)`.
  Tailwind's `--color-*` names are not in it. The font roles, which `tokens.css` hands to
  Tailwind, are root variables here: `--font-sans`, `--font-mono`, `--font-heading`. The fonts
  themselves load from the page's own origin.
- **It follows the browser by default.** A root with no ground class takes the
  browser's light or dark setting (`prefers-color-scheme`), with no script; it is the one `@media`
  block in the file. `class="stone"` forces stone and `class="graphite"` forces graphite. The
  core's `light` and `dark` classes force a ground too. The `system` class is the same as no class.

```html
<html data-theme="lockdown">                  <!-- follows the browser -->
<html data-theme="lockdown" class="graphite"> <!-- always graphite; class="stone" for stone -->
  <link rel="stylesheet" href="plain.css">
  <link rel="stylesheet" href="lockdown-theme.css">   <!-- the app's own 14 accent slots -->
```

`scripts/check.mjs` parses the file (whole comments, flat rules, the one `@media` block, nothing
to fetch), checks it declares what `tokens.css` declares, and resolves every role and knob on
both grounds, with no theme and with an app's theme on a box, and on a root with no ground class
under both browser settings, against `tokens.css`. The playground's
Plain CSS view (`?view=plain-css`) loads it in a frame per mode under `style-src 'self'` and
compares every colour with the page's own `tokens.css`.

## Type roles

32 roles, one set for every theme and both grounds, in `tokens/type.json` as DTCG typography
composites. The build emits five variables per role:

```css
--type-<role>-family    /* var(--g-font-sans) or var(--g-font-mono) */
--type-<role>-weight
--type-<role>-size      /* rem */
--type-<role>-leading   /* rem; always a multiple of 4px */
--type-<role>-tracking  /* em */
```

`@unicron/ui`'s stylesheet turns each role into one `type-<role>` utility. Components use those,
never a raw `text-sm` or `font-medium`.

| Role | Family | Weight | Size / line height (px) | Tracking | For |
|---|---|---|---|---|---|
| `large-title` | Geist | 700 | 28 / 34 | -0.014em | The title of a phone's main screen |
| `lead` | Geist | 500 | 24 / 32 | -0.01em | A large opening line; a page's name; a sheet's title |
| `title` | Geist | 600 | 20 / 28 | 0 | Page titles in an app; a dialog's title |
| `nav-title` | Geist | 600 | 17 / 24 | 0 | The small centred title in a phone's top row |
| `subtitle` | Geist | 600 | 15 / 20 | 0 | Panel and section headings |
| `crumb` | Geist | 500 | 15 / 20 | 0 | The title row's breadcrumb |
| `body` | Geist | 400 | 15 / 24 | 0 | Default reading text |
| `body-strong` | Geist | 500 | 16 / 24 | 0 | Emphasized long text |
| `response` | Geist | 400 | 15 / 24 | 0 | What a model wrote, and a mail's body |
| `control` | Geist | 400 | 14 / 20 | 0 | Text inside a larger control |
| `control-strong` | Geist | 600 | 14 / 20 | 0 | The label of a large button |
| `ui` | Geist | 400 | 13 / 20 | 0 | Interface text: rows, menus, a field's value |
| `ui-emphasis` | Geist | 500 | 13 / 20 | 0 | Button labels, the selected row |
| `label` | Geist | 500 | 13 / 20 | 0 | Labels and section names in a sidebar |
| `overline` | Geist | 600 | 13 / 16 | 0 | The small label over a section or a value |
| `caption` | Geist | 400 | 12 / 16 | 0 | Small supporting text |
| `folio` | Geist | 500 | 12 / 16 | 0 | A small emphasized number or count |
| `meta` | Geist | 400 | 12 / 16 | 0 | Time, model and place lines |
| `tab-label` | Geist | 500 | 10 / 12 | 0 | A phone tab's label |
| `tab-label-selected` | Geist | 600 | 10 / 12 | 0 | The selected phone tab's label |
| `number-count` | Geist | 600 | 24 / 32 | -0.005em | A large count in a tile |
| `code-inline` | Geist Mono | 400 | 13 / 20 | 0 | Code, paths and ids |
| `code-reveal` | Geist Mono | 400 | 15 / 24 | 0.02em | A shown secret or one-time code, spaced for reading aloud |
| `mono-row` | Geist Mono | 400 | 13 / 20 | 0 | A row's mono line that holds a person's own words (a username, a site), as typed |

Eight more roles still build so older screens keep working, but no part uses them: `display`,
`display-compact`, `code-display`, `number-hero`, `number-metric`, `number-index`,
`brand-wordmark` and `icon-glyph`. Don't use them in new work.

- **Mono is for code alone.** Labels, counts and times are in Geist.
- **Text shows as typed.** No role changes the case, so write sentence case, with ` · ` between the
  parts of a line.
- Every line height is a multiple of 4, except `large-title`, which stands alone on its row.
- Figure style is not a variable. The stylesheet sets tabular figures on `overline`, `folio`,
  `meta`, `number-count` and the mono roles. For a number in any other role that changes in place
  while a person watches (a countdown, a running total), add `type-number-tabular`, so its digits
  keep their places. `Metric` does it for you with `live`.
- One exception to "every text is a role": on a touch screen a field's value is 16px, on the ui
  role's weight and 20px line (the code-inline role's, in a mono field). iOS zooms the page into
  any field set under 16px when it takes focus. Every field does it (`fieldTextOnTouch`: Input,
  Textarea, TextField, ChipField, Select, the command menu's search, the Composer, SecretField's
  edit input), and nothing else may. The browser gate (`apps/playground/tests/rules.spec.ts`)
  names it, with bold text in prose and the fitted characters of the large type view.
- No role holds a colour. Three utilities add a default ink: `type-overline` and `type-meta`
  take the label ink, and the old `type-support` takes the secondary ink. A colour class on the
  same element wins; a colour set on a parent does not reach them.
- These older utilities are deprecated aliases in the stylesheet:
  `type-page-title` → `title`, `type-section-title` → `subtitle`, `type-group-title` → `label`,
  `type-support` → `caption`. `type-body`, `type-body-strong`, `type-meta` and `type-overline`
  keep their names and take the new values.

**Fonts.** `font.sans` is `"Geist Variable", Geist, ui-sans-serif, system-ui, sans-serif` and
`font.mono` is `"Geist Mono Variable", "Geist Mono", ui-monospace, SFMono-Regular, Menlo,
monospace`. The tokens only name the families. `@unicron/ui` loads the font files.

## Sizes, radius, strokes, spacing

**Radius.** Corners are rounded, and larger things have larger corners.

| Role | Size | Tailwind | For |
|---|---|---|---|
| `--radius-xs` | 4 | `rounded-xs` | a keycap, a small mark |
| `--radius-control`, also `--radius` | 6 | `rounded`, `rounded-sm` | fields, menu rows, sidebar rows, controls with `shape="soft"` |
| `--radius-md` | 8 | `rounded-md` | menus, list rows, small cards, soft controls 40 tall or more |
| `--radius-lg` | 12 | `rounded-lg` | dialogs, cards, banners |
| `--radius-xl` | 16 | `rounded-xl`, and every larger step | a chat bubble, a group of rows |
| `--radius-round` | fully round | `rounded-full` | buttons, chips, tabs, and toggles (unless `shape="soft"`), the tab bar, dots, avatars |

The composer's corner is one and a half times `--radius-xl` (24). `pnpm lint:tokens` keeps a list of
the parts that may use `rounded-full`, each with its reason.

**Sizes**

| Role | Size | Tailwind | For |
|---|---|---|---|
| `--size-control-s` | 28 | `h-control-s` | small buttons, tabs, filter chips |
| `--size-control-m` | 32 | `h-control-m` | buttons, fields, menu and sidebar rows |
| `--size-control-l` | 40 | `h-control-l` | large buttons, such as a sheet's |
| `--size-control` | 48 | `h-control`, `size-control`, `min-h-control` | the phone's floating controls, tab bar and status strip |
| `--size-touch-min` | 44 | `min-h-touch-min`, `size-touch-min` | the floor for a touch target |
| `--size-icon` | 20 | `size-icon` | an icon |
| `--size-check`, `--size-index`, `--size-track` | 20, 24, 4 | — | Figma's checkbox, index cell and progress track |
| `--size-field-text-touch` | 16 | — | a field's text on a touch screen ([Type roles](#type-roles)) |

**Strokes.** `--stroke-rule` is 1px, for hairlines and borders. `--stroke-emphasis` is 2px, for
focus and error borders and the bar on a selected row.

- Every other fixed size is a tier 3 knob of the component that draws it.
- On a touch screen a field grows to 44, and a smaller control keeps its drawn size but takes
  presses across 44 (`hit-area`).
- A stroke never adds height. On a part that hugs its content, a rule is an inset shadow, not a
  border. `@unicron/ui`'s stylesheet has the utilities.
- **Spacing has no tokens.** Tailwind's 4px unit is Figma's `space/004`, so `gap-3` is
  `space/012`. Layout spacing is a multiple of 4. The half steps 2, 6, 10 and 14 (`0.5`, `1.5`,
  `2.5`, `3.5`) are for inside a component only.

### Percentages

For space that should follow the window, or a container, and not be one pixel size.

| Role | Share | For |
|---|---|---|
| `--inset-fluid-s`, `-m`, `-l` | 2, 4, 8% | space around a part. A dialog keeps `m` above and below |
| `--inset-side-s`, `-m`, `-l`, `-xl` | 16, 24, 28, 32% | space on each side that sets a part's width. A larger inset is a narrower part |

- They are plain numbers (`0.04`), in `percent.*` in tier 1. DTCG gives a dimension only `px` and
  `rem`, so `4%` is not a valid value there.
- **A component knob says what the share is of, and its limits.** `{inset-fluid-m} * 100cqmin` is 4%
  of the shorter side of the window; `{inset-side-l} * 100%` is 28% of the box the part sits in. Put
  it in a `clamp()` with a floor and a cap in `rem`, and `round()` it to the 4px grid.
- `cqmin` and `cqi` read the nearest size container, and the window when there is none. An app that
  opens dialogs in a frame of its own gives that frame `container-type: size`
  ([05 · Consuming](05-consuming.md#dialogs-in-a-frame-of-your-own)).
- Figma variables have no percentage. Figma holds the result in pixels, in `Unicron / Window`, with one
  mode per window size.

## Elevation and frost

Only things that float over the page cast a shadow. Cards and panels keep a hairline.

| Role | Tailwind | For |
|---|---|---|
| `--shadow-popover` | `shadow-popover` | menus |
| `--shadow-dialog` | `shadow-dialog` | dialogs |
| `--blur-frost` (24px) | — | the blur behind a frosted surface |

Two utilities put these together, so a component never writes a shadow or a blur itself:

- **`surface-frost`**, for a menu: `surface-popover-frost` over the blur, the popover shadow, and a 1px
  hairline inside. For a person who asks their system for less transparency it is the solid
  `surface-popover`.
- **`surface-dialog`**, for a dialog: the solid `surface-popover` under the dialog shadow.

## Scrim

`bg-surface-scrim` is the colour: black on graphite, `#141618` at 64% on stone. How much of it
shows is a tier 3 knob, set per ground as Figma draws it:

| Knob | Graphite | Stone | Behind |
|---|---|---|---|
| `--c-scrim-sheet` | 0.5 | 1 | a phone sheet |
| `--c-scrim-dialog` | 0.6 | 1 | a desktop dialog |
| `--c-scrim-menu` | 0.32 | 1 | a menu that dims the screen (quick create) |

On stone the knob is 1, so the role's own 64% is the whole dim behind every layer: Figma's stone
frames dim 64% behind sheets, dialogs and menus alike. A scrim is never opaque and never blurred.

## Motion

Semantic roles carry motion; components use these, never a raw duration or curve. How the parts
use them, the rules, and how to add a motion: [09 · Motion](09-motion.md).

**Durations**

| Role | Value | For |
|---|---|---|
| `--motion-press` | 100ms (`duration.press`) | a control going down under a press |
| `--motion-fast` | 120ms (`duration.fast`) | hover, a small state change, a tooltip or a menu appearing, anything leaving |
| `--motion-base` | 200ms (`duration.base`) | a small surface arriving: a dialog, a popover, a toast |
| `--motion-state` | 280ms (`duration.state`) | a surface changing state: a sheet or a panel opening, a selection moving |
| `--motion-move` | 400ms (`duration.move`) | travel across the screen |
| `--motion-tick` | 1000ms (`duration.tick`) | one second of a countdown, run linear; one turn of `Spinner` (`--c-spinner-turn-duration`), eased on `--motion-ease-move` |
| `--motion-spin` | 900ms (`duration.spin`) | one even turn of the working ring (`StatusOrb`, `RunTrace`); `animate-spin` runs on it. Generic loading (`Spinner`) is on the tick role, so it never reads as an agent at work |
| `--motion-pulse` | 1400ms (`duration.pulse`) | one beat of a pulse or a breathing halo; `animate-pulse` runs on it |

400ms is the ceiling: no default transition runs longer (`spin`, `pulse` and `tick` are loops, not
transitions). 120ms is the floor for a change you watch: shorter reads as a jump. A press is the
one faster role, because the hand is already on the control.

**Curves**

| Role | Value | For |
|---|---|---|
| `--motion-ease` | `cubic-bezier(0.2, 0, 0, 1)` (`ease.standard`) | the default: any transition with no better role |
| `--motion-ease-enter` | the same curve (`ease.standard`) | things arriving |
| `--motion-ease-exit` | `cubic-bezier(0.32, 0, 0.67, 0)` (`ease.in`) | things leaving, with a shorter duration than the entrance |
| `--motion-ease-move` | `cubic-bezier(0.65, 0, 0.35, 1)` (`ease.in-out`) | travel and resize |
| `--motion-ease-emphasis` | `cubic-bezier(0.34, 1.63, 0.64, 1)` (`ease.back`) | a slight overshoot (about 112%) for a rare moment |
| `--motion-ease-pulse` | `cubic-bezier(0.4, 0, 0.6, 1)` (`ease.pulse`) | a pulse loop |

**Springs**

A spring is a tier 1 token of `$type: "spring"` with `stiffness`, `damping` and `mass`. The builder
samples it into a CSS `linear()` curve, so a spring is a timing function with a matching duration:

| Role | Spring | Overshoot | Duration role | For |
|---|---|---|---|---|
| `--motion-spring-settle` | 256 / 20 (`spring.settle`) | about 8% | `--motion-spring-settle-duration` (400ms) | a thumb or a pill arriving at a new place |
| `--motion-spring-firm` | 300 / 26 (`spring.firm`) | under 3% | `--motion-spring-firm-duration` (380ms) | a sheet or another large surface; no visible bounce |

```css
transition: transform var(--motion-spring-firm-duration) var(--motion-spring-firm);
```

Each duration is the time its spring takes to stay within 1% of rest. `spring.pop` (484 / 19.8,
about 20% overshoot) exists in tier 1 as `--g-spring-pop` with no role: it is for an app's
expressive layer, never a default. For JS, `dist/tokens.json` keeps each spring's raw numbers
(`tokens["--g-spring-settle"].spring`), and `@unicron/tokens/spring` exports the solver the builder
uses (`springPosition`, `springToLinear`, …), so a gesture in an app runs the same spring as the
CSS and can start from the finger's release speed.

**Stagger and press**

| Role | Value | For |
|---|---|---|
| `--motion-stagger` | 50ms (`stagger.step`) | the delay between siblings that enter in turn |
| `--motion-stagger-max` | 4 (`stagger.max`) | siblings after this many start together, so a whole list is in within 400ms |
| `--motion-press-depth` | 0.96 (`press.depth`) | scale of a pressed control |
| `--motion-press-depth-small` | 0.9 (`press.depth-small`) | scale of a pressed icon-size control |

**In Tailwind.** The theme map points Tailwind's default transition at `--motion-fast` and
`--motion-ease` (`--default-transition-duration`, `--default-transition-timing-function`), so a bare
`transition-colors` is on the system. The curves and the two springs are utilities: `ease-standard`,
`ease-enter`, `ease-exit`, `ease-move`, `ease-emphasis`, `ease-spring-settle`, `ease-spring-firm`.
A duration is written `duration-(--motion-state)`. Toasts are moved onto `--motion-base` (arriving) and
`--motion-fast` (leaving) from `@unicron/ui`'s stylesheet, since sonner's own runs 400 to 500ms on
plain `ease`.

**Rules.** No motion literals in a primitive: `pnpm lint:tokens` refuses a raw duration, a generic
or hand-written curve, a tier 1 motion variable and `transition-all` in `packages/ui/src`
([contributing](06-contributing.md#contracts-not-goodwill)). Animate transform and opacity; anything else needs a reason. Nothing in a default runs
longer than `--motion-move`. A control used many times a minute gets no visible bounce.
`pnpm --filter @unicron/tokens test` holds the numbers to this: the ceiling, each spring's overshoot
band and settle time, and the emphasis curve's peak.

**Reduced motion.** `@unicron/ui`'s stylesheet ends with one system-wide layer for
`prefers-reduced-motion: reduce`, unlayered so it wins over utilities: entrances and exits
(tw-animate-css) fade in place instead of sliding, growing or turning; transitions keep only colour
and opacity, at `--motion-fast`; `animate-spin`, `animate-pulse`, `animate-ping` and
`animate-bounce` stop, with or without a variant in front (an indeterminate `Progress` pulses
through `group-data-indeterminate/progress:animate-pulse`); and `Spinner` stays as a still glyph at reduced opacity, so it still reads as
busy. A component with its own loop stills it in the same layer, by `data-slot`.

## The Tailwind map

`dist/tokens.css` ends with an `@theme inline { … }` block that exposes tier 2 to Tailwind v4:

- every semantic colour as `--color-<name>: var(--<name>)`, so `bg-surface-ground`,
  `text-text-label`, `bg-background`, `text-muted-foreground`, `bg-swatch-01`;
- the fonts as `--font-sans`, `--font-mono`, `--font-heading`;
- the radius scale, `--radius-xs` to `--radius-4xl`, and the two shadows. Their names are also role
  names, so the build writes them in a small plain `@theme` block after the inline one (an inline
  key would read itself);
- the control sizes, the icon size and the touch floor as `--spacing-control`, `-control-s`,
  `-control-m`, `-control-l`, `--spacing-icon` and `--spacing-touch-min`, which Tailwind's sizing and
  spacing utilities read;
- the default transition and the `ease-*` utilities ([Motion](#motion)).

The type roles are not in the map: `@unicron/ui` writes their utilities by hand.

## Contrast

Contrast is judged by APCA first; WCAG 2.x is kept for borders and rings. The method comes from
[Emphasis Engine](https://github.com/snds/emphasis-engine) (`docs/architecture.md`):
**measure outcomes, not variables.**

- **A recipe is a pair as a component paints it,** through the component's own opacity modifiers
  and mixes (a hover wash, a tint), over the stack it sits on.
- **Every recipe is measured on both grounds.** In `pnpm test`: the Unicron default theme, which
  is the core's gate; the example app layer's theme; and the five apps' themes the playground
  carries, each with its own list of misses. An app runs the same tool on its own theme
  (`unicron-contrast`, [05 · Consuming](05-consuming.md#3a-declare-your-apps-theme)).
- **Its element kind sets its floor.** The text floors are the direction's targets, the ones
  Figma's values were solved to:

  | Element kind | Floor | Examples |
  |---|---|---|
  | `text-body` | APCA Lc 90 | main text |
  | `text-secondary` | Lc 75 | descriptions, helper lines |
  | `text-label` | Lc 60 | labels, meta, and any coloured text (`primary-text`, `secondary-live`, `critical-text`, a status word) |
  | `text-display` | Lc 45 | `primary-display`, at 36px and up |
  | `on-fill` | Lc 75 | text on `primary-fill`, `critical-fill`, `needs-you-fill`, `warning`, `info` |
  | `solid` | Lc 30 against what it sits on | a mark with no words: a progress cell, a dot, an edge, a tab indicator |
  | `text-small` | Lc 75 and 4.5:1 | the small-text inks (`small-label`, `small-primary`, `small-critical`, `small-live`) |
  | `text-aa` | 4.5:1 (WCAG 1.4.3) | the warning ink as small text on stone |
  | `focus`, `border-error` | 3:1 (WCAG 1.4.11) | the focus ring; a field's focus border and error border (`line-focus`, `line-invalid`) |
  | `control-edge` | 3:1 (WCAG 1.4.11) | the edge that alone shows a control: an unchecked checkbox, a field's resting border (`line-field`) |
  | `fill`, `text-faint`, `border-rest`, `border-decorative`, `state`, `surface` | reported, not gated | a fill that holds a label (a button); the faintest ink; a decorative 1px edge; separators; how far a hover or a surface moves |

- **A field's resting border is held to 3:1**, against the field's `surface-raised` box and the
  ground outside it. `line-field`, as Figma draws it, falls short, so it is a named exception. A
  resting edge that something else backs up (a switch's knob, a float button's glyph, a button's
  label) is still reported.
- **A mark with no words is gated; a fill with a label is not.** A progress cell, a
  dot, an edge or a tab indicator has only its lightness to show it, so it holds Lc 30. A button
  is found by its label, which is gated as `on-fill`; its fill is reported (`fill`). On graphite
  the identity and critical fills are under Lc 30, so marks there take `primary-mark` and
  `line-invalid` (the text colours), and the progress knobs (`--c-progress-primary`,
  `--c-progress-critical`) do the same: a countdown's last ticks are the critical text colour on
  graphite.
- **An edge that is all a control shows is gated.** An unchecked checkbox has no glyph, no knob
  and no text inside it, and its raised fill barely moves off the ground, so its edge is held to
  3:1 (`control-edge`). It is drawn in the label ink (`--c-checkbox-edge`), not the
  hairline.
- **Labels read apart from the text above them.** Secondary is gated at least Lc 10 over label, on
  every surface they share (the ground, a raised surface, a selected row). Body and secondary are
  one step, so size and weight tell them apart. `small-label` is gated never to read stronger than secondary on the ground and a raised surface.
- **A plain alias is not measured twice.** `check.mjs` pins each shadcn name to its Figma role,
  and the role is measured.
- **Disabled controls are exempt.** A disabled control draws at 50% opacity, so its label reads
  under every floor above, on purpose (WCAG 2 exempts inactive controls). No recipe measures a
  disabled state. Do not leave a control disabled with no other cue.
- **`text-faint` is for disabled words and decoration only**, which WCAG exempts,
  so it is reported. Anything a person reads to act takes `text-label`.

### Exceptions: misses, named and reported

A miss is never hidden and no value is changed to hide one. `scripts/contrast.mjs` lists each by
name, with what it measures in each mode, under "Exceptions": reported, not gated. Every list
has to match its run's misses exactly, so an exception that starts passing fails the run.

- **The core's list** holds the misses every theme shares. Most are step 11 as words on graphite,
  up to Lc 5 under the floor. Radix aims step 11 at Lc 60 on its own background, step 2, so a
  popover or a wash takes it under.
- **An app's list** is its own file, passed to the tool, and holds only misses of that app's accent.
  The five apps' lists are in `apps/playground/src/app-themes/<app>.exceptions.json`.

The core's list, in short:

<!-- contrast:exceptions start · written by `node scripts/contrast.mjs --write-docs` (packages/tokens); do not edit by hand -->
The run lists 62 measures in 56 recipes. In short:

| What | Where | Measures | Floor |
|---|---|---|---|
| Labels and coloured words on step 11 | both | Lc 55.0 to 59.96 | Lc 60 |
| Body ink (step 12) under a pressed or selected wash | both | up to Lc 7.0 under | Lc 90, 75 |
| A field's resting border (Unicron's fainter lines, kept) | both | 1.33:1 to 1.48:1 | 3:1 |
| The warning yellow's ink, and its step 11 as small text on white | both | up to Lc 0.5 under | Lc 75, 4.5 |
<!-- contrast:exceptions end -->

The table is written from the default run (`node scripts/contrast.mjs --write-docs`), and every
default run fails when it differs, so its numbers stay current. Run
`pnpm --filter @unicron/tokens contrast` for the full list. For each miss, change the
role to another step, accept the miss, or change the floor. A colour itself is never edited.

### Must differ

An identity must not pass for a status. In every mode a run measures, the gate reports how far
the identity sits from `success` and from `critical` (fill, text and wash), as the OKLab distance
(ΔEOK), the lightness gap and the hue gap: reported, not gated. As a reading aid, under ΔEOK 0.05
two colours read as the same at a glance, and under 0.15 as close. Soft surfaces (step 3) of two hues
sit close, so a wash never
says something on its own: it always has words or a mark with it.

### Recipes, and where they live

The core recipes (the roles on the surfaces they share, and the states) are in
`packages/tokens/scripts/contrast.mjs`. Each component area adds its own file,
`packages/tokens/scripts/recipes/<area>.mjs`, when its components land; the script loads every
file in that folder. The format is in
[`scripts/recipes/README.md`](../packages/tokens/scripts/recipes/README.md). `foundation.mjs`
measures the twelve swatches ([Swatches](#swatches)).

`pnpm --filter @unicron/tokens test` runs it three times (so CI does): on the default theme, on
the example app layer (`examples/app-extension.css`), and on the five apps' themes in the
playground. Each run prints one line per recipe, with the measure in each mode, then the
exceptions and the must-differ rows, and fails on any miss that is not a named exception.
`--rows` adds the drawn colours, the WCAG ratio and the APCA Lc for every recipe and mode;
`--print-exceptions` prints the misses as entries to paste into a list, and justify.

## Figma parity

The Figma library has one primary, Unicron's, and two modes: dark and light. An app sets its own
primary in its code, never in the library. The app pages in the Figma file keep their colors through
a hidden collection, `Unicron / App color`, with one mode per app.

`packages/tokens/tokens/figma/theme-2026-11-24.json` is a checked-in snapshot of the Figma read-out:
the 113 theme roles on both grounds (for the library and for each of the five apps), the 22 text styles, and the space, radius and size numbers.
`scripts/figma-parity.mjs` (part of `pnpm test`) resolves the built CSS as a browser would and
fails if anything differs:

- the roles every theme shares (all but the `primary-*` and the focus ring), on both grounds;
- the default theme's own accent, against the one primary the library shows;
- the five apps' themes the playground carries (`apps/playground/src/app-themes/<app>.json`),
  laid over the build, on both grounds: every role and every slot's hex. Each app owns its theme now; these copies still have to be Figma's;
- every type role: family, weight, size, line height, letter spacing, case. Three
  kinds are reported and never fail: `mono-row` and `nav-title`, which Figma has no style for yet
  (`"figma": "pending"`), `overline`, where the code is ahead of Figma (`"ahead"`), and the eight
  older roles (`"retired"`);
- the nine sizes and the radius scale;
- every spacing step against Tailwind's 4px unit.

A value changes in Figma first. Then a new read-out, a new snapshot
(`node scripts/figma-snapshot.mjs <figma-tokens.json>`), and the sources follow until the check
passes. The snapshot is never edited by hand.

**Ahead of Figma.** When a colour has to land in code first, `tokens/figma/ahead-of-figma.json` names
each role whose colour Figma has yet to take, with both values. A role on the list that comes to
match fails the check until the line is deleted, so the list only shrinks. It is empty now: Figma has
the 3.0 palettes, published on 2027-01-01. The check also compares what a role is linked to in Figma,
not only its colour. `node scripts/figma-parity.mjs --write-ahead` writes the list again.

`line-focus` and `primary-mark` are not Figma variables yet. Each points at `primary-fill` or
`primary-text`, depending on the ground.

## How to add a token

1. Decide where it goes.
   - A raw value → `global.json`.
   - A role every product shares → `semantic.json`, as a reference.
   - A knob a core primitive reads → your area's file, `tokens/component/<area>.json`. The build
     merges every file in that folder with `component.json`. A file there may re-declare a knob
     that `component.json` holds (the build prints a note); two area files may not declare the
     same knob.
   - A role only your product has → your app extension file, not this package.
2. Add the token with `$type` and `$value` (a reference where possible). A semantic colour that
   differs by ground gets a `dark` mode. One that only points at another role does not: the build
   declares it on both grounds for you.
3. Run `pnpm tokens:build && pnpm test && pnpm lint:tokens`.
   - `check.mjs` fails if a contract name is missing, an alias points somewhere else, a colour is
     missing from a ground, or an app role leaked into the core.
   - `figma-parity.mjs` fails if a built value differs from Figma's.
   - `contrast.mjs` fails if a recipe is under its floor and is not a named exception.
   - The lint fails if a tier 2 or tier 3 colour is a raw value, if a role points at the legacy
     neutral ramp, if a knob's colour reads tier 1 (`{needs-you.fill}`, the raw value, where
     `{needs-you-fill}`, the role, is meant), if a default theme slot is not a hex that says where
     it came from, if an app's theme turns up in the core, if a type role is off the 4px grid, or if a primitive in
     `packages/ui/src` carries a colour or motion literal.
4. If the token should be a Tailwind utility and is not a semantic colour, add it to the theme
   extension in `semantic.json` (`radius`, `spacing`) or extend `scripts/build.mjs`.

**A value Figma holds** (a theme slot, a type role, a size) is not edited here on its own. See
[Figma parity](#figma-parity).

## App extension layer

Product-only roles, and the product's own theme, live in the product, after the core import. The
documented example is `packages/tokens/examples/app-extension.css`. Rules:

- Declare the theme in the layer: all 14 accent slots under `[data-theme="<app>"]`, as raw values
  (the example's first block). Switch it on in the HTML (`data-theme`, the `dark` class), not in
  CSS. Measure it with `unicron-contrast` in CI ([05 · Consuming](05-consuming.md#3a-declare-your-apps-theme)).
- Alias a role (`--*`), not a raw value: a raw value does not change with the ground.
- A role that only points at core roles is the same on both grounds: declare it once, on
  `:root, .light, .dark, [data-theme]`, so it follows a nested box too.
- A role that differs by ground swaps on the core's two ground selectors, copied as they are
  ([How the two axes resolve](#how-the-two-axes-resolve)). A plain `.dark` leaves a `data-theme`
  box in a dark page on the light values while the core roles around it turn dark.
  `scripts/check.mjs` holds the example to this, and to declaring all 14 accent slots; `pnpm test`
  measures the example's theme against its own list of misses.
- Expose your roles to Tailwind with your own `@theme inline` block.

See [05-consuming.md](05-consuming.md).

## Legacy names

These still work. Don't reach for them in new code.

| Legacy | Why it stays |
|---|---|
| `--g-hue-*` | Bare hue angles for an app's tinted surfaces |
| `muted-foreground-on-fill` | Fills re-point `--muted-foreground` at it. It equals `muted-foreground`: Figma has one label ink |

The colour ramps (`--g-neutral-*`, `--g-blue-*` and the rest) are gone:
[10 · Migrating to 2.0](10-migrating-to-2.0.md) says what to read instead.

## Figma variables

Figma holds the system in four collections. The code mirrors them, under its own names:

| Figma collection | Holds | In code |
|---|---|---|
| `Unicron / Primitives` | the raw colours, by app and ground | the shared colours are in `global.json`, with the Unicron default accent (not in Figma yet); each app's accent is in the app's own layer (the playground's copies: `apps/playground/src/app-themes/`) |
| `Unicron / Theme` | 80 roles, two modes per app | the Figma roles in `semantic.json` |
| `Unicron / Space` | 19 spacing steps, 7 radii, 9 sizes | Tailwind's 4px unit, `radius.*`, `size.*` |
| `Unicron / Window` | the percentage insets, and the dialog's margin and widths, in pixels at six window sizes | `inset-fluid-*`, `inset-side-*`, `dialog.*`: the code computes them for any window. Change a share, a floor or a cap in both places |

The 22 text styles of `Unicron Type/`, and the eight in its `Retired` folder, are in `type.json`. Figma
has no variable for a stroke width, `success`, `warning`, or the edge, mark and small-text roles: those
exist only in code.
