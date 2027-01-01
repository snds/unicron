---
name: unicron
version: 2
description: The shared look of Vale, Warpcore, Lockdown, Synapse, and Fontface. Calm, rounded and ink-first; Geist in sentence case, fill before line, neutral graphite; one identity colour per app, one live colour, one purple for "this needs you".
themes:
  apps: [warpcore, vale, lockdown, synapse, fontface]  # each declares its accent in its own layer
  default: unicron
  grounds: { graphite: dark, stone: light }
colors:
  # Unicron's own default theme (global.json). Each app sets only the seven primary-* slots, on each
  # ground, in its own layer under [data-theme="<app>"]; the playground's copies are in
  # apps/playground/src/app-themes/<app>.json. Every other colour is shared.
  graphite:
    surface-ground: "#191919"
    surface-sunken: "#101010"
    surface-raised: "#191919"
    line-rule: "#EDEDED14"
    line-field: "#EDEDED24"
    line-grid-dot: "#EDEDED24"
    text-body: "#EEEEEE"
    text-secondary: "#EEEEEE"
    text-label: "#B4B4B4"
    text-faint: "#6E6E6E"
    primary-fill: "#4778B5"
    primary-fill-hover: "#3A6BA7"
    primary-on-fill: "#FFFFFF"
    primary-text: "#8DBCF7"
    primary-strong: "#D2E8FF"
    primary-soft: "#142740"
    primary-display: "#8DBCF7"
    secondary-live: "#73B7FF"
  stone:
    surface-ground: "#FFFFFF"
    surface-sunken: "#F9F9FB"
    surface-raised: "#FFFFFF"
    line-rule: "#1A1B1E14"
    line-field: "#1A1B1E24"
    line-grid-dot: "#1A1B1E24"
    text-body: "#1F2024"
    text-secondary: "#1F2024"
    text-label: "#62646A"
    text-faint: "#8B8E95"
    primary-fill: "#255B9C"
    primary-fill-hover: "#144C8B"
    primary-on-fill: "#FFFFFF"
    primary-text: "#3369AB"
    primary-strong: "#1F3755"
    primary-soft: "#EBF3FE"
    primary-display: "#3369AB"
    secondary-live: "#0E75CF"
  # The same in every app.
  needs-you:
    graphite: { fill: "#8E4EC6", on-fill: "#FFFFFF", text: "#D19DFF", message: "#301C3B" }
    stone: { fill: "#8E4EC6", on-fill: "#FFFFFF", text: "#8145B5", message: "#F7EDFE" }
  critical:
    graphite: { fill: "#BE2323", on-fill: "#FFFFFF", text: "#FF9083", soft: "#410A09" }
    stone: { fill: "#B7191C", on-fill: "#FFFFFF", text: "#CB322E", soft: "#FEECE9" }
  scrim: { graphite: "#000000", stone: "rgb(20 22 24 / 0.64)" }
typography:
  sans: '"Geist Variable", Geist, ui-sans-serif, system-ui, sans-serif'
  mono: '"Geist Mono Variable", "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
  roles: 32
rounded:
  xs: 0.25rem
  control: 0.375rem
  md: 0.5rem
  lg: 0.75rem
  xl: 1rem
  round: 999px
spacing:
  unit: 0.25rem
size:
  control-s: 1.75rem
  control-m: 2rem
  control-l: 2.75rem
  control: 3rem  # the phone's floating controls
  touch-min: 2.75rem
stroke:
  rule: 1px
  emphasis: 2px
motion:
  press: 100ms
  fast: 120ms
  base: 200ms
  state: 280ms
  move: 400ms
  ceiling: 400ms
  ease: cubic-bezier(0.2, 0, 0, 1)
  ease-exit: cubic-bezier(0.32, 0, 0.67, 0)
  ease-move: cubic-bezier(0.65, 0, 0.35, 1)
  press-depth: 1px
iconography:
  family: Material Symbols Rounded, outlined, weight 400 (inline SVG, under IBM Carbon's names)
  sizes: { md: 20px, sm: 16px }
---

# unicron: the look

This file says what the five apps look like and why. Values live in
[`@unicron/tokens`](docs/02-tokens.md), parts in [`@unicron/ui`](docs/03-components.md). Where
this file and Figma disagree, Figma's `Unicron / Components` page and Sean's decisions win, and
this file is wrong.

## The look

Calm, rounded, ink-first. Close to the Claude apps: quiet chrome, the content in front.

- **Content is the focal point.** The open message, the task, the password's details: that is what
  the screen is for. Headings and chrome stay quiet.
- **Sentence case, one sans.** Every label is Geist in sentence case. Mono is for code alone.
- **Rounded.** Controls, the tab bar, the composer, chips and toggles are fully round; cards and
  bubbles take the large radius.
- **Fill before line.** A chip, a bubble, a toggle's track is a soft wash with no outline. The
  composer and fields keep a line; dividers segment content, never decorate it.
- **Neutral graphite.** The dark ground's greys carry no hue; colour is rare, so it means
  something when it shows. A popover is lighter than the page; a card is set apart by its hairline.
- **One mark per state.** The Status Mark (needs you, working, failed …) says a state wherever it
  shows; needs you is always the purple.
- **Separators are ` · `.** Plain numbers, never padded (`3 of 6`). The copy lint holds both.
- **Real data.** Every label, number and mark is real and relevant. No lorem, no decorative codes.

The anatomy of the small parts came from shadcn/ui on Base UI. That is a guide to how a part is
built, not to how it looks.

## Colour

**One system, five apps.** Each app declares one colour, its accent. Everything else is shared, and
graphite's neutrals have no hue.

| App | Accent | On graphite | On stone |
|---|---|---|---|
| Warpcore | indigo | `#5B54E8` | `#4F46E5` |
| Vale | Japanese indigo | `#27728F` | `#186683` |
| Lockdown | bronze | `#8A6A5E` | `#7D5E54` |
| Synapse | magenta | `#B42A72` | `#A8226A` |
| Fontface | teal | `#0F766E` | `#0F766E` |

Synapse's magenta sits close to `critical`, so that pair is watched.

**Every colour is a Radix step.** Palettes start from Radix, unedited, and a role picks the step Radix
meant for its job: 1 and 2 backgrounds, 3 to 5 interactive parts, 6 to 8 borders, 9 and 10 solids, 11
and 12 text. When a pair misses its contrast floor, change the step, never the colour. The hairlines
are Unicron's own and fainter ([02 · Tokens](docs/02-tokens.md#palettes)).

**Two axes,** set on `<html>` (or any box). A component never sets either.

- **App:** `data-theme="warpcore" | "vale" | "lockdown" | "synapse" | "fontface"`. With none,
  Unicron's own default.
- **Ground:** graphite (dark, the `dark` class) or stone (light). Both come from the same roles.

So Figma's mode `vale / graphite` is `<html data-theme="vale" class="dark">`.

**The roles**

- **Surfaces and lines.** `surface-ground` is the page. `surface-sunken` is a step below it, for
  a sidebar or a track. `surface-raised` is a field or a card: the page's own shade inside a hairline. `surface-popover` is a
  step above.
  `line-rule` is a hairline and `line-field` a field's edge. `surface-scrim` dims the page behind a layer.
- **Text, three levels and a faint.** `text-body` for reading and titles; `text-secondary` for
  the lines that explain; `text-label` for labels, meta, overlines and placeholders; `text-faint`
  for an index number, and never as the only way to read something.
- **Primary is identity.** `primary-fill` with `primary-on-fill` is the one solid action.
  `primary-text` is identity-coloured words. `primary-soft` is a selected row. `primary-display`
  is identity at 36px and up.
- **Secondary is live.** `secondary-live` is one blue in every app. It marks work happening now:
  an agent, a sync, the lit part of a progress bar. Nothing else.
- **Needs you** is one purple, the same in every app. Purple has no alert meaning, so waiting on a
  person never looks like a mild error. Yellow means warning and nothing else.
- **Messages are soft.** A toast, a banner, a strip and the needs-you block take their palette's
  background step with its edge and ink (`message-*`), never the full solid. A button inside may be solid.
- **Critical** is the error set, the same in every app: fill, on-fill, text, soft.
- **Swatches,** `swatch-01` to `swatch-12`, are a person's own colours for a calendar, a note or
  a label. A swatch is a bar, an edge or a small tile beside a name. It is never a status and never a
  fill behind text.
- **Status, counts, labels, and charts** have their own shared sets
  ([02 · Tokens](docs/02-tokens.md)). `success`, `warning` and `info` read them.
- The shadcn names (`background`,
  `foreground`, `muted`, `border`, `ring`, …) still work; each is an alias of a role.

**Contrast is solved, then measured.** Text is held to APCA: body Lc 90, secondary 75, labels and
coloured text 60, large display 45, text on a fill 75. Every pair a component paints is measured
on both grounds, in the default theme and all five apps. A miss that is Figma's own value is a named exception, reported for a decision,
never hidden ([02 · Tokens → Contrast](docs/02-tokens.md#contrast)).

## Type

Geist for every word and number; Geist Mono for code alone. Every text is a type role
(`type-<role>`), never a hand-picked size. Size/line-height in px:

`lead` 24/32 · `title` 20/28 · `large-title` 28/34 (a phone tab root) · `nav-title` 17/24 ·
`subtitle` 15/20 · `body` 15/24 · `body-strong` 16/24 · `response` 15/24 · `crumb` 15/20 ·
`control` 14/20 · `control-strong` · `ui` 13/20 · `ui-emphasis` · `label` 13/20 · `overline`
13/16 · `caption` 12/16 · `folio` 12/16 · `meta` 12/16 · `tab-label` 10/12 ·
`tab-label-selected` · `number-count` 24/32 · `code-inline` mono 13/20 · `code-reveal` mono
15/24 · `mono-row` mono 13/20.

- Kept only until the apps stop using them: `display`, `display-compact`,
  `code-display`, `number-hero`, `number-metric`, `number-index`, `brand-wordmark`,
  `icon-glyph`. The parts don't use them.
- Every line height is a multiple of 4, except `large-title`, which stands alone on its row.
- No role sets a case; write sentence case.
- `response` is for what a model wrote, and for a mail's body. `body` is the app's own voice.
- A control's label and value are `ui`; a line that explains is `caption`.
- The four names from before 1.0 are aliases: `type-page-title` → title, `type-section-title` →
  subtitle, `type-group-title` → label, `type-support` → caption. `type-measure` caps prose at 72ch.

## Icons

Material Symbols Rounded, outlined, drawn as inline SVG from a curated, typed set. The names are IBM
Carbon's.

- 20px by default. 16px only inside a compact control (a button, a tab, a chip, inline meta),
  and the control sets that itself.
- An icon takes the ink of the text around it. A current item does not fill its icon.
- An icon alone is never the only name of a control.
- **No sparkle icons.** What a model wrote is marked by a live-coloured edge and an overline.
- An app registers its own glyph only where the set has none.

## Layout and grid

- **4px.** Space is a multiple of 4. A component's box is a multiple of 4 tall. Inside a
  component, 2, 6, 10 and 14 are allowed.
- **Reading text sits on the grid.** Body size and larger, outside controls. Labels, meta, control
  text and anything centred against a control are exempt: vertical centring wins there.
- **Strokes never add height.** A rule is drawn inside its box (`rule-t`, `rule-box`, `edge-l`),
  so a row is the same height with or without one.
- **Group by space.** The space inside a group is clearly smaller than the space between two
  groups: 1 to 2 or wider (16 inside, 32 between).
- **Rules and space, not cards.** A list is rows with space, or a hairline between them. A panel
  is a column with a rule. A raised surface is for things that sit on the page: a field, a bubble, a layer.
- **Flush left.** Text and rows start at one edge. A reading column is 720 wide at most.
- **Sizes.** A button, a field, or a menu row is 32 tall (`size-control-m`), a small one 28, and a
  large one 44. The phone's floating controls are 48 (`size-control`). Nothing a finger presses is under 44
  (`size-touch-min`): a smaller control widens its target, not its drawing.
- **Width classes.** Compact (under 600) is the phone chrome. Medium (600 to 1023) is the desktop
  shell with one content column. Expanded (1024 and up) puts list and detail side by side.

## Chrome

The patterns are Apple's floating chrome. The look is this system's: solid and fully round,
with no glass.

**Phone.** Content is full bleed under two floating rows.

- **Top row:** the app's lockup at the left (a mark and a wordmark), one or two float buttons at
  the right.
- **Bottom row:** search at the left, an icon-only tab bar in the middle, and the app's create
  action at the right, in thumb reach. That button is the screen's primary fill.
- **Status strip:** one line above the bottom row for what is live or waiting: an undo, a running
  task, a sign-in request.
- **Scrolled:** the large title becomes a small centred one, the wordmark hides, the tab bar
  shrinks to its active tab, and the strip moves into the bottom row. There are never more than
  two bars at the foot.
- **Scroll edge:** content fades into the ground under the chrome. It is a masked fill of the
  ground, the one gradient in the system. It is not a blur.

**Desktop.** A sidebar, edge to edge on the sunken surface: the lockup, sections of nav items under
quiet headings, and a foot with status, the account, and Settings. A 48-tall title row runs across the
top, with the window's own buttons at its start in a desktop app. The content is columns with rules
between them.

**Layers.** A menu is frosted: it lets the page through, blurred, with a soft shadow. A dialog is
solid, with its own shadow. A sheet, a popover, and a toast are the raised surface with a 1px rule.
Behind a layer the page dims through `surface-scrim`: on graphite 50% behind a sheet, 60%
behind a dialog, 32% behind a menu; on stone the role's own 64% for all three. A scrim is never
opaque. On a phone a dialog, a menu and a popover become a bottom sheet.

## Gestures

- **A row swipes.** Left shows its actions; the outermost is the primary-filled one, and a full
  swipe runs it. Right runs one leading action.
- **The chrome answers too.** Slide along the tab bar to move between sections. Scroll minimizes
  the chrome. Hold the create button for quick create. Swipe up on the status strip to open what
  it is about. Swipe the page head sideways to change account, vault or workspace. Pull down to
  refresh.

**Safety**

- An approval never happens on a swipe. A sign-in or a merge opens a review first.
- A full swipe runs only an action that can be undone.
- A needs-you strip cannot be swiped away.
- A swipe from the screen's left edge belongs to the system's way back.
- **Every gesture has a key or a press.** No action is reachable by a gesture alone.

## States

Figma draws no states. These are the system's own, and they are still Sean's to confirm.

- **Hover:** a 5% ink wash (`surface-hover`) on a neutral part; a solid fill takes its own hover step.
- **Pressed:** an 8% wash (`surface-selected`); a solid keeps its hover step and goes down.
- **Focus:** one 2px ring in the accent, 2px clear, on every control. A field shows a 2px inside
  border in the accent instead. In a needs-you message the ring takes the message's ink.
- **Selected, current:** the 8% wash (`surface-selected`) with an inset identity bar. Text keeps its inks.
- **On:** an active filter chip takes a 12% wash in body ink. A pressed toggle is inverted ink. A chosen segment is a raised pill on its sunken track.
- **Disabled:** 50%. When the reason is one the person can fix, the control says it in a line
  underneath and stays reachable.
- **Loading:** a spinner where the icon was; the label stays. The "agent is working" motion is
  reserved for agents: generic loading never borrows it.
- **Error:** the critical set, with words. A field shows a 2px critical inside border.

Motion is mechanical: short, eased firmly to a stop, on the motion roles
([motion](docs/02-tokens.md#motion)). Animate opacity and transform. Everything stills under
reduced motion.

- **Timing:** 100 to 400ms, never longer in a default. A press is 100ms; hover, a tooltip, a menu
  and anything leaving 120ms; a layer arriving 200ms; a panel or sheet 280ms; travel 400ms.
- **Press:** 1px into the page. No zoom.
- **Layers:** fade in place, or fade and move one 8px step off the trigger. No zoom, no blur.
- **Bounce:** none on a control met many times a minute. A sheet settles on a spring with under 3%
  overshoot. More is the app's choice, in the expressive stylesheet.
- The rules and every part's motion: [09 · Motion](docs/09-motion.md).

## Emphasis

1. **One solid primary on a screen:** its one main action. With a layer open, count the layer.
2. **The identity colour is for three things:** that action, identity text, and selection. Keep
   it under a tenth of the screen.
3. **Selection is never solid.** It is the 8% wash and an inset bar.
4. **The live colour appears only on live or agent work.**
5. **The purple means "this needs you", and nothing else.** At most one block or strip on a
   screen. One solid action inside it; a second action is text only. No other solid primary
   shape within 96px of it in the content.
6. **Colour never carries a meaning alone.** A status has a word, a shape or a glyph beside it.
7. **Do not let three heavy shapes compete:** a primary button, a needs-you block and a solid
   anything else.

## Banned

- Glass, blur, or frost on anything but a menu or a small group of floating controls.
- Gradients as decoration. The scroll edge is the one gradient.
- Shadows on anything but a menu, a dialog, or a small group of floating controls. Glow, anywhere.
- Sparkle icons and glowing orbs.
- Mono caps labels, `//` separators, zero-padded or numbered rows, segmented
  progress as decoration, dashed bars.
- A solid primary for selection, or more than one solid primary on a screen.
- The needs-you purple for anything but "this needs you", and a full solid fill behind a message.
- Fake data: lorem, invented codes, decorative barcodes.
- Stock photography. An empty state is words and one action.
- Three bars at the foot of a phone.
- A colour, a px value or a motion value written into a component. A `--g-*` value in a
  component. A `className` on a system part to make a new part.

## Role list (tier 2)

Figma's roles: `surface-ground` `surface-sunken` `surface-raised` `surface-popover`
`surface-popover-frost` `surface-scrim` `line-rule` `line-strong` `line-field` `line-focus`
`line-invalid` `line-grid-dot`
`text-body` `text-secondary` `text-label` `text-faint` `primary-fill` `primary-on-fill`
`primary-mark` `primary-text` `primary-soft` `primary-display` `secondary-live` `secondary-soft` `needs-you-fill` `needs-you-on-fill`
`critical-fill` `critical-on-fill` `critical-text` `critical-soft`.

Small text: `small-label` `small-primary` `small-critical` `small-live`.

Status and counts: `status-done` `status-working` `status-failed` `status-idle` `status-needs-you`
`info-fill` `info-on-fill` `severity-concerning-fill` `severity-concerning-on-fill`
`severity-urgent-fill` `severity-urgent-on-fill`.

Labels, charts, and codes: `label-<colour>`, `viz-<name>`, `qr-plate` `qr-module`
([02 · Tokens](docs/02-tokens.md) lists each).

States and diff: `surface-hover` `surface-selected` `state-hover` `state-pressed` `diff-added` `diff-removed`.

Swatches: `swatch-01` `swatch-02` `swatch-03` `swatch-04` `swatch-05` `swatch-06` `swatch-07`
`swatch-08` `swatch-09` `swatch-10` `swatch-11` `swatch-12`.

Aliases (the shadcn contract): `background` `foreground` `card` `card-foreground` `popover`
`popover-foreground` `primary` `primary-foreground` `secondary` `secondary-foreground` `muted`
`muted-foreground` `muted-foreground-on-fill` `support-foreground` `faint-foreground` `accent`
`accent-foreground` `destructive` `border` `input` `ring` `protected` `protected-foreground`
`sidebar` `sidebar-foreground` `sidebar-primary` `sidebar-primary-foreground` `sidebar-accent`
`sidebar-accent-foreground` `sidebar-border` `sidebar-ring`.

Older status names: `success` `success-foreground` `success-surface` `warning` `warning-foreground` `info`
`info-foreground` `attention` `attention-foreground` `attention-surface` `running`
`running-foreground` `running-surface`.

Sizes: `--size-control-s` `--size-control-m` `--size-control-l` `--size-control`
`--size-touch-min` `--size-icon`. Strokes: `--stroke-rule` `--stroke-emphasis`.
Radius: `--radius-xs` `--radius-control` (also `--radius`)
`--radius-md` `--radius-lg` `--radius-xl` `--radius-round`. Shadow and blur: `--shadow-popover`
`--shadow-dialog` `--blur-frost`. Fonts: `font-sans` `font-mono` `font-heading` (an alias of sans).

Motion: `--motion-press` `--motion-fast` `--motion-base` `--motion-state` `--motion-move`
`--motion-tick` `--motion-spin` `--motion-pulse`; the curves `--motion-ease` `--motion-ease-enter`
`--motion-ease-exit` `--motion-ease-move` `--motion-ease-emphasis` `--motion-ease-pulse`; the
springs `--motion-spring-settle` `--motion-spring-firm`, each with a `-duration`;
`--motion-stagger` `--motion-stagger-max` `--motion-press-depth` `--motion-press-depth-small`.
