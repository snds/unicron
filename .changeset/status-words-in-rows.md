---
"@unicron/tokens": minor
"@unicron/ui": minor
---

Status words and tags are easier to read on light. Words such as "Running" and "Failed" in a row are now 4.5:1 or more, selected or not.

- **Rows:** on light, hovered and selected rows are one step lighter. This is `surface-hover` and `surface-selected`. Buttons, tabs, menus, chips, and a person's chat bubble look the same as before: they use two new roles, `surface-quiet` and `surface-quiet-strong`, and so do `state-hover`, `state-pressed`, and `accent`. If your own control uses `bg-surface-hover`, switch it to `bg-state-hover`.
- **Words:** new roles `status-done-word`, `status-working-word`, `status-failed-word`, `status-warning-word`, and `status-needs-you-word`. ListRow, NavItem, Steps, and RunTrace use them. If your app colors its own word in a row, use one of these, such as `text-status-failed-word`, and remove any local override.
- **Tags:** gray is stronger on both grounds, and indigo and purple are lighter on dark, so each is 3:1 or more on a selected row.
- **The "concerning" unread dot** is yellow again on light, with a thin edge.
