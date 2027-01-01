---
"@unicron/tokens": patch
"@unicron/ui": patch
---

Installing Unicron no longer installs AGPL code. The contrast tool now measures APCA with `colorjs.io` (MIT) instead of `apca-w3`, which pulled in `colorparsley` (AGPL). Every result is the same, so themes and exceptions files need no change. The `@unicron/ui` package description also names its icons correctly: Material Symbols.
