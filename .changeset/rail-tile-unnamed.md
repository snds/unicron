---
"@unicron/ui": patch
---

`SidebarFoot` in the rail hides its initials tile from assistive tech when the tile is the Settings button, an account link or an account button, as the open row already does. The control's own name ("Settings, 1 setup change to review") is now the only name, which clears axe's `label-content-name-mismatch` (found by Synapse's accessibility walk, synapse #311). A tile that is not a control keeps its name.
