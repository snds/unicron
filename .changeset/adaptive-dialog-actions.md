---
"@unicron/ui": minor
---

Dialogs stay inside their window. When a dialog runs out of height, `DialogBody` scrolls and the header and footer stay put, so the scroll fade no longer crosses the buttons (Dialog, AdaptiveDialog, ConfirmDialog). In a `full` dialog the footer sits at the bottom edge. CommandDialog no longer runs past the bottom of a short or narrow window: its results scroll instead. An app that put the header, body and footer inside its own wrapper sees no change until it moves them right inside `DialogContent`.
