---
"@unicron/tokens": minor
"@unicron/ui": minor
---

Controls can be fully round or soft, and large buttons are 40 tall.

- **Shape:** `shape="soft"` gives a 6px corner, or 8px on a control 40 tall or more. Button, IconButton, SplitButton, Toggle, ToggleGroup, TabsList, SegmentedToggle, FilterChip, FilterChipGroup, and FilterToken take it. A group sets it for everything in it. Nothing changes until you set it: `default` and `pill` are fully round.
- **Large buttons are 4px shorter:** `size="lg"` and `size="icon-lg"` go from 44 to 40 in every app. So do ApprovalSheet's answers on a phone and TopBar's back button. A touch still reaches them across 44. The token is `--size-control-l`. If your app uses it for something that must be 44, use `--size-touch-min`.
- **IconButton** takes `loading`: a 20px spinner in the icon's place.
