---
"@unicron/ui": minor
---

Screen reader names:

- `SidebarFoot` takes `status.label`, the name of a status line that opens something ("Claude: 12% left, open Spending"). Without it the line is still named by its words.
- `SidebarFoot` in the rail, without Settings: an account link or button with no `label` had no name at all. It is now named by the account's name and meta ("Sean, $1.20 today").
- `SettingsFrame` on a phone: a section row with a mark reads "About, Update ready", not "About , Update ready".
