# @unicron/tokens

## 3.2.0

### Minor Changes

- 0ed0aee: Controls can be fully round or soft, and large buttons are 40 tall.
  
  - **Shape:** `shape="soft"` gives a 6px corner, or 8px on a control 40 tall or more. Button, IconButton, SplitButton, Toggle, ToggleGroup, TabsList, SegmentedToggle, FilterChip, FilterChipGroup, and FilterToken take it. A group sets it for everything in it. Nothing changes until you set it: `default` and `pill` are fully round.
  - **Large buttons are 4px shorter:** `size="lg"` and `size="icon-lg"` go from 44 to 40 in every app. So do ApprovalSheet's answers on a phone and TopBar's back button. A touch still reaches them across 44. The token is `--size-control-l`. If your app uses it for something that must be 44, use `--size-touch-min`.
  - **IconButton** takes `loading`: a 20px spinner in the icon's place.

## 3.1.0

### Minor Changes

- dcaf0f8: Status words and tags are easier to read on light. Words such as "Running" and "Failed" in a row are now 4.5:1 or more, selected or not.
  
  - **Rows:** on light, hovered and selected rows are one step lighter. This is `surface-hover` and `surface-selected`. Buttons, tabs, menus, chips, and a person's chat bubble look the same as before: they use two new roles, `surface-quiet` and `surface-quiet-strong`, and so do `state-hover`, `state-pressed`, and `accent`. If your own control uses `bg-surface-hover`, switch it to `bg-state-hover`.
  - **Words:** new roles `status-done-word`, `status-working-word`, `status-failed-word`, `status-warning-word`, and `status-needs-you-word`. ListRow, NavItem, Steps, and RunTrace use them. If your app colors its own word in a row, use one of these, such as `text-status-failed-word`, and remove any local override.
  - **Tags:** gray is stronger on both grounds, and indigo and purple are lighter on dark, so each is 3:1 or more on a selected row.
  - **The "concerning" unread dot** is yellow again on light, with a thin edge.

## 3.0.1

### Patch Changes

- e0e5a04: Installing Unicron no longer installs AGPL code. The contrast tool now measures APCA with `colorjs.io` (MIT) instead of `apca-w3`, which pulled in `colorparsley` (AGPL). Every result is the same, so themes and exceptions files need no change. The `@unicron/ui` package description also names its icons correctly: Material Symbols.
- 348dc15: Figma now has the 3.0 colors, so the package's list of colors that were ahead of Figma is empty. No color changes, and there is nothing to do.

## 3.0.0

### Major Changes

- 7500706: Every color now comes from a Radix palette, unedited. Needs-you is purple instead of amber, and toasts, banners, and other messages use a soft background instead of a solid one. All 31 named Radix palettes ship in light, dark, and alpha (`@unicron/tokens/palettes/<name>.css`). Borders stay as they were.
  
  To move: run `npx unicron-codemod colors <dir>`, then give your theme its 14 slots (it had 10). Steps: docs/11-migrating-to-3.0.md.

## 2.8.0

### Minor Changes

- 0ad9489: The window sets a dialog's width, less a percentage on each side, between a floor and a cap. In a 1440px window the sizes are close to before (a form is 632, was 640); they grow on larger windows (848 at 1920) and shrink on smaller ones. ApprovalSheet, CrownJewelGate, LargeTypeView and CommandDialog follow. The space around a dialog is 4% of the window's shorter side, from 24 to 64px. In a window too narrow for its floor a dialog goes edge to edge; a question and the command menu keep their margin.
  
  New tokens: `--inset-fluid-s|m|l` (2, 4, 8%), `--inset-side-s|m|l|xl` (16, 24, 28, 32%), `--c-dialog-<size>-width`, `--c-dialog-text-max-width`.
  
  If your app sets `--c-dialog-<size>-min-width` or `-max-width`: they are now the floor and the cap, and content no longer widens a dialog. Set both to the same length for one fixed width. If your app passes `container` to a dialog, give that box `container-type: size`.

## 2.7.1

### Patch Changes

- 0891ac1: The READMEs describe the current look, and NOTICE credits the icon drawings to Google's Material Symbols.

## 2.7.0

### Minor Changes

- 51b855c: Branch Mark (one icon for each state of a branch or its pull request), Status Stack (overlapping dots at the end of a sidebar row), and Left Ring, Left Bar and Left Bars (how much of a limit is left). `NavItem` takes `status` and `pulls`, and a name too long for its row scrolls while the row is pointed at. `TooltipDetail` is a two-line tip, `FilterChip` takes a `mark`, and `SidebarFoot` takes a `meter` and a status line that opens something.

## 2.6.0

### Minor Changes

- 2fb753b: Dialogs centre on the app's content instead of the window. Close is a ghost icon button, centred on the header's title, in Dialog, Sheet, ReviewFrame, PopoverHeader and the frame's peek and companion. Desktop columns run the content area's full height, so the rule between two columns and every scroll bar meet both edges, and they fade where they scroll (so do dialogs, sheets, panels, command lists and ScrollArea). The selected bar on NavItem, ListRow and TaskRow keeps 8 clear of the row's words. An app that padded `AppFrameColumn bleed` keeps its look; one that relied on the frame's own 24 outside a column pads its content itself. `bleed` is on `AppFrameList` and `AppFrameDetail` too, for content that scrolls inside itself. Scroll bars are thin and take the theme's line color.

## 2.5.0

### Minor Changes

- b25821b: A person's chat bubble and the small chips are fill-only (Unicron visual QA, Sean 2026-12-10: "Agreed. Let's unify"). The bubble drops its 1px line and the raised fill for a soft wash, `--c-chat-bubble-fill` (surface-selected), with rounder corners; the composer keeps the chat's only line. `FilterChip` at rest is a 5% wash with no edge; on, and an open trigger, is a 12% wash in body ink.

## 2.4.0

### Minor Changes

- `--c-app-frame-list-column`: 48rem (768), the centred list column for a page that lists. The reading column stays 720 (Warpcore page review, 2026-11-28).

## 2.3.0

### Minor Changes

- Type role `overline` leaves the Swiss caps (Sean, 2026-11-28, every app): Geist SemiBold 13/16 in sentence case, no tracking, no `case`. Same 16px line, so nothing moves. Marked `figma: "ahead"` (a new status: in Figma, but the code moved first; parity reports it and does not fail) until Sean updates `Unicron Type/overline`. No role sets a case now.

## 2.2.0

### Minor Changes

- Type role `nav-title`: Geist SemiBold 17/24, the phone top row's small centred title (Sean, 2026-11-28, every app). Marked `figma: pending` until `Unicron Type/nav-title` is in Figma.

## 2.1.0

### Minor Changes

- 9e77fc9: The 2.0 sidebar. `AppFrameSidebar flush` is 240 wide on the sunken ground, edge to edge, and the frame drops its page gutters beside it. Its top row holds the lockup and the primary as an icon button; `windowButtons` adds the Mac row (the window buttons' room and Hide sidebar) over a 36 row. Collapsed it is a 56 rail. New `SidebarFoot` (Figma 178:4541): a status line, an edge-to-edge rule, and the account row with Settings, filled while Settings is open. `TitleRow` takes the frame's header area. New tokens: `--c-app-frame-sidebar-flush-width` (15rem) and `--c-app-frame-sidebar-flush-rail` (3.5rem). The 1.x sidebar stays the default until 3.0.

## 2.0.1

### Patch Changes

- Stone `text/label` is one step darker: #6A6C72 to #686A70, in Figma and code (Sean, 2026-11-24). On a selected row (8% over the ground) it measured 4.48:1, just under WCAG AA. It now measures 4.62:1. Graphite is unchanged.

## 2.0.0

### Major Changes

- 7b687ef: Unicron 2.0 foundations, from the published Figma library (2026-11-24): a theme is the accent only (10 slots); shared neutrals in four surface layers with alpha lines, hover and selection; status, count, severity, label and chart roles; the radius scale (4, 6, 8, 12, 16, round); app-sized type in one sans with seven new roles; popover and dialog shadows and the frost blur. The legacy ramps are gone. See docs/10-migrating-to-2.0.md.

### Minor Changes

- d33e2d7: 2.0 controls, from the Figma library: Button is M 32 / S 28 / L 44 with a ui/emphasis label in sentence case, a 6px corner and a line/field edge on Secondary, plus a new `quiet` kind; Icon Button is a 32 or 28 square. Filter Chip is a round 28px pill (ui role, line/rule edge; on is the selected wash). New `CountBadge` (minor, default, concerning, urgent). Unread marks and counts use the shared count blue (info/fill). `cn` now merges the named sizes (h-control-m, size-icon).
- 6bc83e7: `Dialog` takes the 2.0 Dialog (Figma 76:139). The popup sits on the popover surface under the dialog's edge shadow (the new `surface-dialog` utility), with 12px corners. The header and footer are bands of their own, each with a rule that runs edge to edge. The header has 20 above and 16 under the title, the footer has 16 above and below its actions, and the actions sit 12 apart. The title takes the title role (20/28 semibold). The `dialog.padding-top` knob is now 1.25rem: 20 above, below, and between the bands. A sticky footer pins on the popover surface.
- 903c446: `ContextPanel` open takes the 2.0 Right Panel (Figma 127:460): 360 wide (the `app-frame.context-panel` knob drops from 400), on the ground with a rule at its start. A 48 head holds pill tabs, drawn as Tabs draws them (the 8% selected fill, the count in caption type and label ink), and a ghost 28 collapse button. The body sits 16 in from the sides. A new `composer` prop docks a Composer under the body, 12 in, for panels that can be asked questions.
- 1cfc4f9: 2.0 Pill Tab and Status Mark. Every `TabsList` variant now draws the Figma Pill Tab: 28 tall, a 6px corner, the chosen tab on the neutral 8% fill with body ink. The line indicator and the segmented track are gone; `variant="line"` still builds and draws the same pill. `StatusOrb` draws the Figma Status Mark: round marks in the shared status colours, a quarter arc turning over a faint track for working, a hollow ring for idle, and a disc with a check or a cross for done and failed.

### Patch Changes

- 911f015: `ListRow` takes the 2.0 library's List Row (Figma 9:181). Rows have no dividers; they sit inset in their list with 8px corners. Selected is the 8% fill (surface/selected) with the 2px inset bar, replacing primary-soft and the edge. Inline rows are 56 tall (label meta) or 60 (plain), padded 8 / 10 with 12 between columns; the title is ui-emphasis, and the meta and status are in the meta role in label ink, no longer overline caps. A message is 84 tall, padded 10 / 12: a round unread dot in info/fill, the time as a caption, and the preview cut at one line by default (was two). `tone="live"` is retired (it now colours the status in the working ink); put a working `StatusOrb` in `leading` instead. The account and time are joined by " · ".

## 1.1.0

### Minor Changes

- 05d6a85: **App themes leave the core; Unicron ships its own default theme and a contrast tool for yours** (Unicron 1).
  
  - `tokens/themes/` is gone, and with it the `[data-theme="warpcore|vale|lockdown|synapse"]` blocks in `tokens.css` and `plain.css` and `themes` / `defaultApp` in `tokens.json`. With no `data-theme` the 28 theme slots now hold Unicron's own default theme (neutral surfaces, a quiet slate identity, a teal live colour), which clears every contrast pair the gate measures. `tokens.json` lists the slot names as `themeSlots`.
  - New bin `unicron-contrast <theme.json|theme.css|dir> [--exceptions file.json]`: lays an app's 28 slots over the built roles and knobs and measures every recipe on graphite and stone. Each app passes its own exceptions file; the core's list now holds only misses every theme shares (the critical and needs-you colours). `apca-w3` is now a dependency.
  - `examples/app-extension.css` declares a whole app theme. `NOTICE` added (shadcn/ui MIT, snds/mailbird Apache-2.0).
  
  **New roles** (not in Figma yet): `line-field` (a field's resting border, 3:1; `input` now points at it; Unicron 18), `line-focus` and `line-invalid` (focus and error borders: the fills on stone, the text colours on graphite, 3:1; Unicron 17), `primary-mark` (a mark with no words; Unicron 19), and the small-text inks `small-label`, `small-primary`, `small-critical`, `small-live` (Lc 75 and 4.5:1 on the ground, a raised surface and both washes; Synapse 1). New knobs: `--c-popover-width-wide` (420), `--c-progress-height-large` (8px), `--c-diff-added`. New type role `mono-row` (Geist Mono 13/20; Lockdown 4) and its `type-mono-row` utility.
  
  **Changed values.** `state-hover` 6% → 4%, `state-pressed` 10% → 6% of the ink (Unicron 16); a solid's pressed state is modelled at 85% (Unicron 28); `running-surface` 14% → 6% (Unicron 27); `diff-added` on stone 8% → 3% (Unicron 28); stone `warning` `amber.550` → new `amber.575`, 4.7:1 as small text (Warpcore 2); `--c-progress-primary` and `--c-progress-critical` take the text colours on graphite (Unicron 19). `text-faint` is narrowed to disabled words and decoration (Unicron 25).
  
  **`@unicron/ui`.** `type-number-tabular`, a modifier for a number that changes while you watch; `Metric` takes `live` to turn it on (Unicron 11). `rule-box-emphasis` defaults to `--line-focus` and the `edge-*` utilities to `--primary-mark`.
  
  ### Migrating
  
  1. **Declare your app's theme.** Copy your 28 slots into your own layer under `[data-theme="<app>"]` (the playground's copies, with their Figma ids, are in `apps/playground/src/app-themes/<app>.json` and `.css`). Without it, `data-theme="<app>"` shows Unicron's default theme. Then add `unicron-contrast src/app-extension.css --exceptions src/contrast-exceptions.json` to your checks (`--print-exceptions` writes the first list). See docs/05-consuming.md → Declare your app's theme.
  2. **No `data-theme` is no longer Warpcore.** A page that relied on the default being Warpcore's colours sets `data-theme="warpcore"` and declares Warpcore's theme.
  3. **`plain.css` follows the browser by default** (Unicron 14). A root with no class used to be stone; now it follows `prefers-color-scheme`. Add `class="stone"` (or `light`) to keep stone; `class="graphite"` (or `dark`) forces graphite. `class="system"` still works.
  4. **Point borders and marks at the new roles** (no class goes silent; these are the ones that measure right): a field's resting border `--input` / `line-field`; focus and error borders `line-focus` / `line-invalid` (not `primary-fill` / `critical-fill`); a selected edge, tab indicator or progress cell `primary-mark`; reading text in `text-faint` → `text-label`.
  5. **Deprecated, removed in 2.0** (Unicron 7): `--g-neutral-*`, `--g-white-alpha-*` and the accent ramps `--g-blue-*`, `--g-coral-*`, `--g-green-*`, `--g-amber-*`, `--g-red-*`. They keep their names and values for all of 1.x. Alias a role (`surface-*`, `text-*`, `line-*`), a status role or a swatch instead; 2.0's migration guide lists each replacement, and the core's own status roles move to status-named tokens there.

## 1.0.0

### Major Changes

- f8a9512: Unicron 1.0: the 2026-11 design direction, "Industrial Spec". Four app themes on two grounds, Geist and Geist Mono, IBM Carbon icons, one square 2px corner, flat solid surfaces, and the shells, rows, chat and security parts the four apps share. Everything looks different, and several names changed their job.
  
  **To move an app, follow the migration guide, in order: https://github.com/snds/unicron/blob/main/docs/07-migrating-to-1.0.md**
  
  The three things to do first:
  
  1. Set the app on `<html>`: `data-theme="warpcore" | "vale" | "lockdown" | "synapse"`. The ground is still the `dark` class (graphite) or none (stone).
  2. Run `npx unicron-codemod icons <src> --dry`, read its report, run it once without `--dry`, then fix what `tsc` reports. Icons are Carbon, drawn as inline SVG. `Icon` lost `fill`, `weight`, `grade` and `opticalSize`. Remove the `material-symbols` dependency.
  3. Search your own code for `bg-primary` and `text-primary` used as "the strongest ink": `primary` is now the app's identity colour, for the one primary action. Write `bg-foreground` or `text-foreground` for ink.
  
  What else breaks, by area (the guide has each one, with what to write instead):
  
  - **Roles.** Roles are named as in Figma (`surface-ground`, `text-label`, `primary-fill`, `secondary-live`, `needs-you-fill`, `critical-*`). Every shadcn name stays as an alias, with a new meaning: `muted`, `secondary`, `card` and `popover` are one colour, so `hover:bg-muted` on a raised surface no longer shows (use `bg-state-hover`); `sidebar` is the page ground; `input` is a hairline; `ring` is the body ink.
  - **Type.** 23 roles (`type-display` to `type-icon-glyph`). Body text is 16px, was 14. `type-page-title`, `type-section-title`, `type-group-title` and `type-support` are deprecated aliases; the `--type-page-*`, `-section-*`, `-group-*` and `-support-*` variables are gone.
  - **Radius.** `--radius` and every `rounded-*` step are 2px, was 10px and a scale. `rounded-full` is not a control shape; marks are squares. No shadows, no blur.
  - **Fonts.** Inter is gone. `@unicron/ui/styles` loads Geist and Geist Mono as files.
  - **Controls.** `Button variant="secondary"` is the ink outline, was a grey fill; `destructive` is the solid critical fill; sizes grew (`default` 32 → 40); labels are mono caps. Fields are 48 tall. `Label` is a mono caps overline above a field. A pressed `Toggle` and a checked `Checkbox` are ink, not the primary colour. `Badge` takes `tone`. `Tabs` default is a square segmented control. Segmented `Progress` cuts `segments` cells, 32 by default.
  - **Overlays.** `Dialog` sizes have names (`question` 480, `review` 560, `form` 640, `compose` 720, `viewer` 960, `full`); the default is `form`, so a dialog with no `size` is wider. `DialogAction` keeps its words on a phone. Sheets are square with a rule, and a bottom sheet hugs its content. Menus are solid: the frosted glass is gone. Import `toast` from `@unicron/ui`, not `sonner`, and put the `Toaster` inside the `AppFrame`.
  - **The frame.** `AppFrameDetail` (the companion pane) is now `AppFrameCompanion`; `AppFrameDetail` is the detail column of a list + detail. `AppFrameSidebar` (the list beside the content) is now `AppFrameList`; `AppFrameSidebar` is the navigation column. `AppFrameHeader`, `AppFramePivot` and `AppFramePivotEnd` are removed. `AppFrameNav`, `AppFrameNavItem` and `AppFrameNavEnd` are deprecated shims: use `AppFrameBottomRow` with a `TabBar`. `useViewport`'s width classes moved: `medium` from 600, `expanded` from 1024.
  - **Security.** `SecretField` shows word actions and lays out as a Field Row. `CodeDisplay` takes `layout`, not `density`. `ApprovalSheet` is a centred dialog on a desktop and its `matching` is a union. `AgentPrompt` puts the safe answer first and answers keys by meaning (N and Y), so 1 and 2 no longer answer the defaults.
  - **Knobs.** Removed: `--c-icon-*`, `--c-dialog-{xs…2xl}-*-width` (now by size name), `--c-app-frame-header-height`, `-nav-item-width` and `-pivot-width`, and the old code, approval-timer, risk-tier and agent-prompt-edge colours. Moved: `--c-dialog-padding` 1rem → 1.5rem, `--c-popover-width` 18rem → 20rem, `--c-app-frame-sidebar-width` 18rem → 12.75rem, `--c-progress-fill` is the live colour.
  
  New in 1.0: the phone chrome and the desktop shells (`AppFrameTopRow`, `AppFrameBottomRow`, `AppFrameSidebar`, `AppFrameStatusLine`, `AppFrameTopBar`, `AppFrameFocus`, `SettingsFrame`, `ContextPanel`), `AppLockup`, `FloatButton`, `TabBar`, `Accessory`, `NavItem`, `TopTabs`, `Rail`, `PageHead`, `TopBar`; `ListRow`, `SwipeRow`, `FieldRow`, `ToggleRow`, `FilterChip`, `SectionHeader`, `Metric`, `NeedsYou`, `Banner`, `CalendarEvent`, `MetaList`, `Steps`, `Tile`, `Table`, `DiffBlock`, `LogRow`, `FileChip`, `Highlight`; `TextField`, `SearchField`, `ChipField`, `RadioGroup`, `Toolbar`, `SplitButton`, `InitialTile`, `EmptyState`; `AdaptiveDialog`, `AdaptiveMenu`, `AdaptivePopover`, `OverflowMenu`, `ConfirmDialog`, `TruncatedText`; `Composer`, `ChatMessage`, `ArtifactCard`, `SummaryBlock`, `Prose`, `CodeBlock`; `DigitGroups`, `QrCode`. In the tokens: `swatch-01` to `swatch-12`, `state-hover`, `state-pressed`, `diff-added`, `diff-removed`, `size-control`, `size-touch-min`, and `@unicron/tokens/plain.css` for a page with no Tailwind.
  
  The stylesheet is larger: about 249 kB (38 kB gzip) for `@unicron/ui/styles` in a Vite app, from 157 kB (25.5 kB). An app with a CSS budget can use `@unicron/ui/styles/lean.css` through `npx unicron-sources`, which makes classes for the modules it names (a whole app lands near 33 kB gzip).
  
  Reference: `docs/03-components.md` (components), `docs/02-tokens.md` (tokens), `DESIGN.md` (the look).

### Minor Changes

- bba91eb: Motion tokens widen from two durations and one curve to a full set. New roles: `--motion-press` (100ms), `--motion-state` (280ms), `--motion-move` (400ms, the ceiling), `--motion-tick` (1s, countdown rings); curves `--motion-ease-enter`, `-exit`, `-move`, `-emphasis`, `-pulse`; springs `--motion-spring-settle` and `--motion-spring-firm`, each a CSS `linear()` curve with a `-duration` role; `--motion-stagger`, `--motion-stagger-max`, `--motion-press-depth`, `--motion-press-depth-small`. Tailwind gains `ease-enter`, `ease-exit`, `ease-move`, `ease-emphasis`, `ease-spring-settle` and `ease-spring-firm`. A new `$type: "spring"` (stiffness, damping, mass) is built to `linear()`; the raw numbers are in `tokens.json`, and `@unicron/tokens/spring` exports the solver for JS. `--c-code-rollover-duration` now aliases `--motion-base` (still 200ms). Nothing existing changes value; no component uses the new roles yet.

### Patch Changes

- 841e389: Overlays move onto the motion recipes, in the 1.0 look (fade, or fade and an 8px step off the trigger; no zoom, no blur). They are transitions now rather than keyframes, so dismissing one mid-open turns round from where it is instead of restarting. Dialog and its dim fade in place, 200ms in and 120ms out (was 120ms both ways). Popover fades and steps off its trigger, 200ms in and 120ms out. Tooltip and the command palette fade, 120ms both ways. DropdownMenu and Select fade and step off the trigger in 120ms both ways, and stay still when opened or closed from the keyboard; Select animates for the first time. New recipes `motion-fade-fast`, `motion-anchor` and `motion-anchor-fast` (with `motion-fade` already there), and seven new entries in `motionContracts` (fade, anchor, dialog, popover, tooltip, menu, select). If you restyled these popups with `data-open:animate-in`, `fade-in-*` or `slide-in-from-*` classes, those no longer apply; use the recipes. Tokens: the descriptions of `--motion-fast` and `--motion-base` say what each is for now; no value changes.
- 32578e1: Motion recipes. `@unicron/ui/styles` now carries seven named recipes built only from the motion roles: `motion-press` / `motion-press-sm`, `motion-pop`, `motion-slide` (+ `motion-slide-from-*`), `motion-collapse`, `motion-stagger`, `motion-draw` and `data-shake`, each with a reduced-motion form. New `@unicron/ui/motion` entry (also exported from the root): `useShake`, `rubberBand`, `withViewTransition`, `useReducedMotion`, and `motionContracts`, the recipes' contracts as data. New `CheckDraw` component, a check mark that draws itself. `data-motion="reduced"` on any element puts everything inside it on the reduced-motion path, and `data-motion="off"` removes motion. No existing component changes yet. Tokens: `--motion-stagger-max` drops from 6 to 4, so a whole staggered list lands within the 400ms ceiling.

## 0.16.0

### Minor Changes

- 7b3fc1c: StatusOrb: add `queued`, `paused` and `stopped`, each a still glyph (clock, pause, stop) on its own `--c-status-orb-*` token. A run someone stopped no longer has to borrow `idle`.

## 0.15.0

### Minor Changes

- 1399505: Add `AgentPrompt` (security family): an agent's permission, continue or choice question inline in the conversation, with an attention edge, buttons or numbered rows, Y/N and 1-9 keys for the newest prompt, a bottom sheet on a phone, and a "Waiting for you" announcement. New `--c-agent-prompt-*` knobs.
- 7aac96b: Add `Progress` (Base UI, through the transform): a bar, or `variant="segmented"` for "3 of 7"; the fill turns `success` when complete, and `tone="budget"` warns past 70% and turns destructive past 90%. New `--c-progress-*` knobs.
- 57731d3: Add `StatusOrb` (idle, thinking, working, needs-you, done, failed, offline; told apart by shape and motion as well as colour, its words in the tooltip and name) and an `indicator` prop on `AppFrameNavItem` and `Item` (`{ kind: "attention" | "unread", count }`: a dot on the rail, the pivot and rows, a count badge on the bottom bar). New `--c-status-orb-*` and `--c-indicator-*` knobs.
- 0a0b34b: Add the `success`, `attention` and `running` status roles (fill, `-foreground`, `-surface`) and the `--motion-spin` and `--motion-pulse` roles. `@unicron/ui` adds a system-wide reduced-motion layer, runs `animate-spin` and `animate-pulse` on the motion roles, and gives `Spinner` a `label` (it now reaches screen readers; it was `aria-hidden`).

## 0.14.0

### Minor Changes

- bb9b169: `AppFrame` can now hold columns on the left: `AppFramePivot` and `AppFramePivotEnd` for top-level places, and `AppFrameSidebar` for a list beside the content. New tokens: `--c-app-frame-pivot-width` and `--c-app-frame-sidebar-width`. Existing frames are unchanged, because unused columns take no room.

## 0.13.0

### Minor Changes

- caa53e0: `AppFrame` no longer runs off the screen in a home-screen app: it measures the page rather than trusting `100vh`. `AppFrameNav` is now a floating glass capsule of icons, like the bars in iOS 27, and a pill at the foot of the right edge when height is scarce, as on iPhone Duo. `AppFrameNavItem`'s `label` is now for screen readers only. New: `useViewport().navPlacement` and `pageHeight`, the `nav-rail:` variant, `bleed` on `AppFrameMain`, `--c-app-frame-nav-gap` and `--c-app-frame-nav-item-width`.

## 0.12.0

### Minor Changes

- cf2005f: Adds what an app needs to fit every screen: phones on their side, tablets, foldables and the iPhone Duo. `AppFrame` (the outermost box: page lock, safe areas, keyboard), `AppFrameNav` (a tab bar that becomes a rail on a short screen), `FoldPanes`, `useViewport`, the `short:`, `fold-book:`, `fold-tabletop:`, `standalone:`, `frame-tight:` and `frame-minimal:` variants, an `ultrawide:` breakpoint, and `--c-app-frame-*` tokens. See docs/05-consuming.md, "Fit every screen". Every app gets these without changing anything: `Input`, `Textarea`, `NativeSelect` and `CommandInput` stay at 16px on touch, so iOS no longer zooms into them on a tablet or a phone on its side (their text is 14px only with a mouse now). `Textarea` and `Empty` tighten up on a short screen, side and bottom `Sheet`s keep clear of the notch, and a finger beside a `ResizableHandle` grabs it even when the pane under it scrolls.

## 0.11.0

### Minor Changes

- f7efbba: Dialog footers stay edge to edge when a dialog's padding changes.
  
  - **New token `--c-dialog-padding`** (1rem, the `p-4` the dialog always had). `DialogContent` pads by
    it. `DialogFooter` (and `DialogActions`) reaches out by it to the popup's edges, pads its buttons by
    it so they line up with the content, and a sticky footer pins by it.
  - **Before**, the footer's bleed was fixed at `-mx-4 -mb-4`. A dialog with `p-6` got a footer that
    stopped 0.5rem short of each edge.
  - **To change one dialog's padding**, set the variable: `className="[--c-dialog-padding:1.5rem]"`.
    Don't use `p-*` on `DialogContent`; the footer can't follow a class. To change every dialog,
    re-map the token in the app's extension layer.
  - Nothing changes for a dialog that keeps the default padding.
- dd50ba2: Adds `Popover` and `Select`.
  
  - **`Popover`** is for content a tooltip can't hold: interactive, or longer than a few words. New token `--c-popover-width` (18rem).
  - **`Select`** is a styled list for options that need more than plain text. `NativeSelect` stays the default for a form. Pass `items` so the trigger shows an option's label before the list has opened.
  - `SelectContent` takes the same `width` as `DropdownMenuContent` (`trigger`, `fit`, `auto`), with `fit` as its default. Nothing changes for existing menus.

## 0.10.0

### Minor Changes

- f63af14: Menus sized apart from their trigger, wider dialogs, a prop for closing on an outside click, and sticky footers. From Synapse's app review (2026-10-28).
  
  - **Menu width.** `DropdownMenuContent width`: `"trigger"` (the default, as before: exactly the
    trigger's width), `"fit"` (as wide as its items, at least the trigger), or `"auto"` (as wide as
    its items, whatever the trigger). `fit` and `auto` stop at `--c-menu-max-width` (20rem, new) and
    wrap long labels past it; every list is at least `--c-menu-min-width` (8rem, new).
    `DropdownMenuSubContent` defaults to `"auto"`, so a submenu's floor moves from 6rem to 8rem.
  - **Dialog widths are ranges.** Each `DialogContent size` now fits its content between a min and a
    max width (`--c-dialog-<size>-min-width` / `-max-width`, new). Each min is the old fixed width,
    so no dialog gets narrower; one with long lines or wide content gets wider, up to `sm` 28rem,
    `md` 36rem, `lg` 42rem, `xl` 56rem, `2xl` 64rem. Check dialogs that relied on a fixed width.
    New size `xs` (16–20rem), allowed only under the rule in docs/03-components.md (Dialog widths).
    `CommandDialog` keeps a fixed width, its size's min. The popup carries `data-size`.
  - **`closeOnOutsideClick`** on `Dialog`, `Sheet` and `CommandDialog`: on by default, as before.
    Pass `false` for unsaved work, a destructive step, or a detail sheet beside a list. Escape and
    the close button still close. Base UI's `disablePointerDismissal` still works and wins.
  - **`sticky`** on `DialogFooter`, `DialogActions` and `SheetFooter`: pins the footer to the bottom
    of what scrolls around it and makes it opaque. Off by default.
- e8e7c4f: Visual QA fixes from 2026-10-28, and a pressed state for buttons and rows.
  
  - **`DropdownMenuLabel` no longer crashes outside a group.** On its own it draws a plain label; inside
    `DropdownMenuGroup` or `DropdownMenuRadioGroup` it still names the group.
  - **Rings clear 3:1.** The destructive Button and Badge use the shared focus ring (theirs was 1.43:1
    in light). The `aria-invalid` ring on every control is now `ring-destructive/60` (dark `/50`), up
    from `/20` (`/40`). Both are in the contrast gate. Invalid fields draw a stronger red ring.
  - **`Button size="inline"` is underlined at rest.**
  - **`.light` scope.** Light tokens are emitted on `:root, .light`, and the `dark:` variant stops at a
    nested `.light`, so a light box inside a dark page stays light.
  - **Command scrolls only its list.** cmdk's `scrollIntoView` used to scroll the page to an inline
    Command on mount.
  - **ghost-destructive hovers on its own tint** (`bg-destructive/10`, dark `/20`), so the hover shows
    on a muted footer.
  - **Motion roles.** New `--motion-fast` (120ms), `--motion-base` (200ms), `--motion-ease`. Tailwind's
    default transition runs on them (`--default-transition-duration`, `-timing-function`,
    `ease-standard`). Dialogs enter in 120ms (were 100ms); toasts move on 200ms (sonner's 400ms ease);
    Button transitions only the properties it changes.
  - **Pressed (`active:`) state** on every Button variant and interactive `Item` row, different from
    hover, with its contrast gated.
  - Docs: the disabled-control contrast exemption, `.light`, motion and pressed states.

## 0.9.0

### Minor Changes

- 8b6b9cd: Three text levels instead of two, so lower-emphasis text reads as more than one level.
  
  - `--support-foreground` (new) is Emphasis Engine's text level 4, for the lines that explain:
    `neutral.650` (new) in light, `neutral.150` (new) in dark. `type-support` and the dialog, sheet,
    field, item and empty-state descriptions use it.
  - `--muted-foreground` stays level 3, for the lines that label: meta, captions, overlines,
    placeholders, inactive tabs, keys.
  - `type-overline` is weight 500 (was 600): at 600 the smallest label drew as strong as the level above.
  - Icons inside secondary text take weight 300 (`--c-icon-wght`), so they draw at the text's level.
  - `contrast.mjs` gates each adjacent pair of levels at least Lc 10 apart, coded.
  
  Measured in WebKit on Synapse, the three levels draw about 99, 83 and 70 in light and 99, 85 and
  73 in dark: at least 12 apart, where seven lower roles used to share one level.

## 0.8.0

### Minor Changes

- 5f7a8c7: Secondary text sits a level below primary text, as Emphasis Engine places it, and still reads APCA
  Bronze everywhere.
  
  - `--muted-foreground` is Emphasis Engine's text level 3: `neutral.550` (new) in light, `neutral.250`
    (new) in dark. It reads Lc 81 on white and Lc 80 on the dark page, where before it read Lc 87 and
    88, almost as strong as primary text.
  - `--muted-foreground-on-fill` (new): secondary text on a fill, a shade stronger in light
    (`neutral.600`) so it reads Lc 77 on `bg-muted`. `@unicron/ui`'s styles re-point
    `--muted-foreground` at it inside a fill (`bg-muted`, `bg-accent`, `bg-secondary`,
    `bg-sidebar-accent`, highlighted and selected items, keys), so nothing else changes.
  - `contrast.mjs` gates the gap between the levels: primary and secondary text at least Lc 20 apart
    on each surface they share (now 24.7 in light, 25.5 in dark). The old values fail it (18.9).

## 0.7.0

### Minor Changes

- b3684f2: Closes the two core contrast misses Lockdown measured. `--destructive` moves to new text steps `red.700` (light) and `red.200` (dark): as text it now reads Lc 76 or more on a selected row too (was 74.1 / 74.5, under APCA Bronze's 75), and 75 / 72 as a label on its own tint. Light `--warning` moves to a new `amber.450`: the fill reads Lc 31 or more against the page, the sidebar and a selected row (was 27 against the sidebar, under the solid floor of 30), and its label Lc 62. `red.600` and `red.300` stay, unchanged. `scripts/contrast.mjs` now also checks destructive text on selected rows, status fills as solids, and red's text steps (119 gated recipes, all pass).

## 0.6.0

### Minor Changes

- f00ae3d: Desktop host-contract gaps, slice 4. All additive; existing props, sizes and defaults are unchanged.
  
  - `SecretField` edit mode: `multiline` (with `rows`, default 4) is a textarea for a secret over several lines (a private key, a recovery phrase). It keeps line breaks, stays masked until Show (`-webkit-text-security`, or transparent ink where an engine lacks it), and blocks copy, cut and drag while masked. Edit mode also takes `name`, `required` (native, plus `aria-required`) and `onBlur`, so the browser's form check and form libraries see the field. A host drawing its own masked `Textarea` can switch to `<SecretField mode="edit" multiline … />`.
  - `secretStrengthFromScore(score)` maps a zxcvbn-style 0–4 guess score to `weak` (0–2), `fair` (3) or `strong` (4). The field still never estimates: the estimate belongs in the host's core.
  - `CommandItemAction` (`label`, `icon`, `onAction`, `disabled`) is a second action on a `CommandItem`. A click never selects the item; ⌘↵ (Ctrl+Enter off Apple platforms) runs the highlighted item's action through `Command`; the item is described by the action and its key and carries `aria-keyshortcuts`. A host that handles ⌘↵ itself (with `preventDefault`) keeps doing so.
  - `Command match="keywords"` matches an item that has `keywords` on those alone, so an item keyed by an id is not found by the id's letters; the default (`match="value"`) is cmdk's filter, unchanged. `CommandItem`'s `value` and `keywords` are now documented.
  - `Skeleton variant="row"`: one full-width list row, `--c-skeleton-row-height` tall (new token, 2.5rem). An app with a density setting re-maps that one knob.
  - `DialogContent` `size`: the names are product sizes, not Tailwind's steps (`xl` is `max-w-2xl`); the mapping is documented and pinned by tests, not changed.

## 0.5.0

### Minor Changes

- 7d1fdf4: Accent hues get text steps: `blue`, `coral`, `green` and `amber` each add a `600` for text in light mode and a `300` for text in dark mode, held by `scripts/contrast.mjs` to Lc 75 (reading text) on the page, the chrome and a selected row (`neutral.0`, `.50`, `.100`; `.950`, `.900`, `.800`). Apps draw these hues as text (an area's name, a status word, a link), and `500` / `400`, which are fills, read only Lc 32-67 there. Point an app's text roles at `600` / `300`; keep fills and dots on `500` / `400`. Additive: no existing step changes.

## 0.4.0

### Minor Changes

- c77e17b: Contrast is now checked the way Emphasis Engine checks it: every pair a component paints, through its own opacity (`bg-input/30`, `ring-ring/50`, `hover:bg-primary/80`, `bg-destructive/10`), held to its element kind's floor, APCA first. Reading text Lc 75 (APCA Bronze, under 16px); a label on a fill or tint Lc 60; solids Lc 30; control borders and focus 3:1 as drawn. `scripts/contrast.mjs` measures 101 recipes (73 gated, 28 reported) with no waivers left.
  
  What moves, so every recipe passes:
  
  - `--input` (control borders): `neutral.450` light (new step, 3.4:1), `white-alpha.35` dark (new step, 3.1:1). Was `neutral.200` / 15% white, about 1.3:1 and 1.5:1. Field and switch edges get visibly stronger.
  - `--muted-foreground` dark: `neutral.200` (Lc 86 on every surface). `neutral.300` read Lc 74 on `--muted` and `--accent`, under Bronze for the 12px `Kbd` and secondary text on selected rows.
  - `--destructive`: `red.600` light (new, Lc 84 as text, 73 on its 10% tint), `red.300` dark (new, Lc 76 as text, 70 on its 20% tint). Was Lc 47-70.
  - `--warning` light: `amber.400` (label Lc 71, was 59). `--info` dark: `blue.500` with white `--info-foreground` (Lc 72, was 52).
  - Components, one job per role: inactive tabs use `text-muted-foreground` in both modes (light used `text-foreground/60`, Lc 69); disabled fields fill with `bg-muted` instead of `bg-input/50`; the command palette's search field fills with `bg-muted`; the button-group divider is `bg-border`.
  
  The four contrast waivers from 0.3 are gone: their pairs pass. Expect screenshot baselines to shift for field borders, destructive text, dark muted text and status fills.

## 0.3.0

### Minor Changes

- 0cacf00: Core contrast fixes for #6, judged by APCA with WCAG 2 as the floor. `--muted-foreground` moves from `neutral.500` to `neutral.600` in light and from `neutral.400` to `neutral.300` in dark (Lc 74–87 on background, card, popover, sidebar, accent and muted; WCAG 6.7:1–12.6:1, was 4.05:1 on accent in light). `--ring` moves from `neutral.400` / `neutral.500` to `neutral.900` light / `neutral.100` dark, so the 50% ring the primitives draw clears Lc 30 (Lc 57–63 light, 33–36 dark; WCAG 3.4:1–4.7:1, was 1.5:1). `--sidebar-ring` follows `--ring`. New `scripts/contrast.mjs` runs in `pnpm test`: it resolves every tier-2 role from `dist/tokens.css`, measures the role pairs in both modes with the reference `apca-w3` package (devDependency), prints Lc and WCAG for each, and fails on an APCA floor miss. Floors are written up in `docs/02-tokens.md → Contrast`. Consumers: screenshot baselines shift wherever muted text or a focus ring is visible. Synapse can drop its `--muted-foreground` and `--ring` overrides.

### Patch Changes

- 7536674: New tier-3 knob `--c-dialog-titlebar-inset` (`dialog.titlebar-inset`, default `0px`): the height of an app's own title bar, which Dialog and Sheet popups keep clear of. No visual change at the default.

## 0.2.0

### Minor Changes

- 2dc0b50: `ApprovalSheet` (spec: `docs/specs/security/approval-sheet.md`): approve or deny a request from another device, agent, TV, or contact, with number matching. Approve stays disabled until the digits match; every action is inert for a 500 ms arming delay; two wrong entries deny with reason `retries`; at `expiresAt` (60 s by default) it denies with `timeout`; `kind="device-code"` approves only from `origin="scan"` and otherwise renders no approve control; "This wasn't me" is a third action that calls `onReport`. Tokens: `--c-approval-*` (min width, digit size and gap, timer track/progress/urgent, arm delay, lifetime). Also exported as `@unicron/ui/approval-sheet`.
- bc935b4: `CodeDisplay` (spec `docs/specs/security/code-display.md`): a one-time code grouped for reading (6 as 3+3, 8 as 4+4, Steam 5 as one group), a ring for the time left, the `warning` state at 5 s, the next code shown at 10 s, copy with the shared clipboard countdown that takes the next code in the last 3 s, HOTP with "Next code" and no ring, a clock-skew notice, a host `onHaptic` hook, and a digit-by-digit accessible label. `CodeDisplayList` shares one live region across a list. Tokens: the `code.*` knobs (`--c-code-size-*`, `--c-code-ring-*`, `--c-code-expiring-at`, `--c-code-next-at`, `--c-code-copy-next-at`, `--c-code-rollover-duration`, …). Also importable as `@unicron/ui/security/code-display`.
- bc935b4: CrownJewel treatment (spec `docs/specs/security/crown-jewel-treatment.md`): `CrownJewelMark` (inline lock plus sr-only "Crown jewel"), `CrownJewelSurface` (an inverted `protected` frame that re-maps `--background`, `--foreground`, `--card`, `--muted`, `--border`, … for its subtree, so nested primitives invert with no overrides; refuses to render unless `host` is `app`, `os` or `extension-top-layer`; flips nested SecretField, CodeDisplay and LargeTypeView into gated mode through the exported `useCrownJewel()` context `{ gated, requestProof }`), and `CrownJewelGate` (the "Confirm it's you" dialog at the `biometric` or `password` level, with the arming delay, host-driven `attemptsLeft`, `error` and `busy`). Tokens: the `crown-jewel.*` knobs (`--c-crown-jewel-surface`, `-ink`, `-muted`, `-muted-ink`, `-border`, `-icon-fill`, `-icon-wght`, `-reveal-lifetime`, `-gate-attempts`). Also importable as `@unicron/ui/security/crown-jewel`.
- bc935b4: `LargeTypeView` (spec `docs/specs/security/large-type-view.md`): a fullscreen sheet that shows a secret in groups of three (or four), digits in `info`, letters in `foreground`, symbols in `warning`, with captions naming every symbol and every ambiguous glyph, fit-to-width sizing with − / + steps, a 120 s lifetime, hide on window blur, "Spell out" through a polite live region, keep-awake and brightness host hooks, and a `print` variant that is the recovery-kit page. Tokens: the `large-type.*` knobs (`--c-large-type-min-size`, `--c-large-type-max-size`, `--c-large-type-*-ink`, `--c-large-type-lifetime`, …). Also importable as `@unicron/ui/security/large-type-view`.
- 2dc0b50: `RiskTierBadge` (spec: `docs/specs/security/risk-tier-badge.md`): a closed `tier` union (`standard` · `official` · `tolerated`) shown as plain words from the component-owned `riskTierCopy` map (**Built in** · **Verified** · **Use with care**), with one icon and one colour each. `verified` omitted reads "Checking"; `verified={false}` or an unknown tier renders `unverified`; `explain` adds a help control that lists the manifest's `disclosures`. Tokens: `--c-risk-tier-*` (inks and tints per tier, heights). Also exported as `@unicron/ui/risk-tier-badge`.
- 2dc0b50: `SecretField` (spec: `docs/specs/security/secret-field.md`): a hidden value with a one-shot `getSecret(): Promise<Uint8Array>` handle, a fixed 12-dot mask, hold-to-reveal by default (`revealMode="toggle"` for the 30 s auto-hide), hide on blur / tab hidden / lock / leaving the viewport, one revealed field per document, copy through `host.copy(bytes)` with a countdown and a clear that runs only while the clipboard still holds our value, a `gate` hook (prop or `SecretGateContext`), and an edit mode with the strength word. The value never enters React state as a string. Tokens: `--c-secret-field-*` (mask count, lifetimes, revealed tint, copy ring, meter steps, letter spacing). Also exported as `@unicron/ui/secret-field`.
- a0253d1: Three tier 2 roles for the security components (Lockdown brief §5.7, specs under `docs/specs/security/`): `warning` / `warning-foreground` (amber; expiring codes, approval timers, the tolerated tier), `info` / `info-foreground` (blue; the verified tier, large-type digits), and `protected` / `protected-foreground` (an inverted neutral surface for the crown-jewel treatment). Each swaps in `.dark` and is exposed to Tailwind as `bg-warning`, `text-info-foreground`, and so on. Existing roles are unchanged.

## 0.1.0

### Minor Changes

- 4d46001: First versioned release (0.1.0) of both packages, replacing the git submodule consumers used
  during week one.
  
  - `@unicron/tokens`: ships `dist/tokens.css` + `dist/tokens.json`, the DTCG sources and
    `examples/app-extension.css`. Token lint now enforces that tiers 2 and 3 alias lower tiers: the
    dark `border` / `input` values (`oklch(1 0 0 / 10%)`, `oklch(1 0 0 / 15%)`) moved into two new
    global tokens, `--g-white-alpha-10` / `--g-white-alpha-15`, and `sheet.handle` references
    `{muted-foreground}` instead of a raw `var()`. Emitted CSS values are unchanged.
  - `@unicron/ui`: publishable build (`dist/` only, with `.d.ts`). `@unicron/ui/styles` now
    resolves to `dist/styles/index.css`; per-component subpaths (`@unicron/ui/button`,
    `@unicron/ui/icon`) are exported alongside the root.
