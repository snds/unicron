---
"@unicron/ui": minor
"@unicron/tokens": minor
---

Dialogs centre on the app's content instead of the window. Close is a ghost icon button, centred on the header's title, in Dialog, Sheet, ReviewFrame, PopoverHeader and the frame's peek and companion. Desktop columns run the content area's full height, so the rule between two columns and every scroll bar meet both edges, and they fade where they scroll (so do dialogs, sheets, panels, command lists and ScrollArea). The selected bar on NavItem, ListRow and TaskRow keeps 8 clear of the row's words. An app that padded `AppFrameColumn bleed` keeps its look; one that relied on the frame's own 24 outside a column pads its content itself. `bleed` is on `AppFrameList` and `AppFrameDetail` too, for content that scrolls inside itself. Scroll bars are thin and take the theme's line color.
