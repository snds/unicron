---
"@unicron/ui": patch
---

A dialog whose parts sit inside a `<form>` keeps its title and its actions in view while the body scrolls, as one without a form does. It works with the form around `DialogHeader`, `DialogBody` and `DialogFooter`, or around the body and the footer.

That form no longer draws a box of its own: its padding, gap and background do nothing, and its parts get the dialog's own spacing. Remove any local style that pinned the header or the footer.
