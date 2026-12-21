---
"@unicron/ui": patch
---

An unnamed `InitialTile` (decoration beside a name, or inside a control) draws its initials as generated content instead of text. In the rail, `SidebarFoot`'s tile is that decoration whenever it is the Settings button, an account link or an account button. So the control's own name ("Settings, 1 setup change to review") is the only thing voice control and axe read, which clears `label-content-name-mismatch` (found by Synapse's accessibility walk, synapse #311). A named tile (`name`) still writes its letters. Nothing changes visually.
