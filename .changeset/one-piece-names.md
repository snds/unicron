---
"@unicron/ui": patch
---

- `FilterChipGroup` with `overflow`: the "+N" menu closes once a single choice is made. With `type="multiple"` it stays open, as before.
- Screen reader names with a count or a state read "Comments, 3", not "Comments , 3", in `TabsTrigger`, `ListGroup`, `NavSection`, `NeedsYou`, `FilterButton`, `StepRailItem`, `AdaptiveMenuItem`, and a `Button` or `ToggleGroupItem` with an `indicator`. When a control's label is a component of your own, Unicron can't read its words, so the name has no comma ("Comments 3"). A test that reads hidden words from `textContent` may need the new text.
