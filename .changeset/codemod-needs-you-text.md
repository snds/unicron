---
"@unicron/ui": patch
---

`unicron-codemod colors` now also moves words and icons from the solid needs-you purple to the lighter text purple (`text-needs-you-fill` becomes `text-needs-you-text`). The solid is hard to see on dark, at about 3.4:1. If you already moved to 3.0, run the codemod again; a second run changes only what the first one missed.
