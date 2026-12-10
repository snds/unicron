---
"@unicron/ui": minor
---

Sidebar items get one text column (Unicron visual QA, Sean 2026-12-10: "restructure and evaluate how each sidebar item needs to be visually represented"). A project's mark in a `NavItem` is its bare glyph in its colour, with no square (`iconGlyphInk` exports the ink), so every row's text starts 40 from the edge. `NavSection` headings sit on the icon column in the label role. The trailing slot takes a new mark, `{ state }`: the Status Mark (needs you, working, failed …) or `"unread"`, a blue dot; its words join the item's name.
