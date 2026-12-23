---
"@unicron/ui": minor
---

Parts for a notifications list (Warpcore's approved tray canvas). `NotificationRow`: one line with an unread mark that flips, a title, a body, a time, and what to do about it in place. `Indicator` takes `severity` (`default`, `concerning`, `urgent`), so a bell can take its worst new item's colour; a `FloatButton`'s or nav item's square `mark` takes the same. `TitleRow` takes `sidebarActions`, for what lives in the sidebar's foot while the sidebar is hidden. `Indicator`'s dot is round now, as every other mark is.
