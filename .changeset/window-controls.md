---
"@unicron/ui": minor
---

A desktop app can draw its own title bar. `AppFrame windowControls` (`mac` or `windows`) keeps the shell clear of the window's buttons: the flush sidebar's top row on a Mac (the `TitleRow`'s start once the sidebar is its rail), the `TitleRow`'s end on Windows, a 32 strip in a phone-width window, and layers start under it. `WindowControls` draws Windows' three buttons. `FilterChip` takes `icon`: an icon inside `children` sat on the text's baseline and lifted the label off the chip's centre. New icon: `checkbox`, a plain square. Nothing changes for an app that sets none of these.
