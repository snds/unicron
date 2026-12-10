---
"@unicron/ui": minor
---

New `ListGroup`: a list's rows grouped under one header that folds them away (Unicron visual QA, the Needs-you list; Sean 2026-12-10). The header is a 32 tall band on the 5% wash with a chevron, the group's Status Mark, its label and a neutral count; it is a heading holding one button ("Needs you, 3"). Rows keep their own state mark, also when selected. Order groups by what the person must do first: Needs you, Failed, Working, Queued, Done. The playground's `list-group` view draws the Needs-you list with `ListRow size="compact"`: state mark and kind glyph lead, the project's glyph and name as meta, the age right, one action.
