---
"@unicron/ui": minor
---

Scrubs the Swiss look from the parts' defaults (Sean, 2026-12-10). No part draws a retired type role any more: PageHead `lg` and `md` are `lead` (24/32) with the count in `folio`; Metric is `title`, its hero `number/count` with the unit 4 after it; AppLockup's name is `control/strong` in sentence case; FieldRow `display`, CodeDisplay and DigitGroups `lg` drop `code/display`; SectionHeader's letter is `title`. List rows, status items, accessories, the approval countdown and code countdowns draw a solid bar (live colour) instead of the segmented one; the `segmented` variant stays for now. Countdowns read `8s` and `4:12` (no zero padding, no caps `S`); Steps number `1, 2, 3` and the folio reads `Step 2 of 7`. The retired roles stay in the tokens until the apps stop using them.
