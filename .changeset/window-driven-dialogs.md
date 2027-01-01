---
"@unicron/tokens": minor
"@unicron/ui": minor
---

The window sets a dialog's width, less a percentage on each side, between a floor and a cap. In a 1440px window the sizes are close to before (a form is 632, was 640); they grow on larger windows (848 at 1920) and shrink on smaller ones. ApprovalSheet, CrownJewelGate, LargeTypeView and CommandDialog follow. The space around a dialog is 4% of the window's shorter side, from 24 to 64px. In a window too narrow for its floor a dialog goes edge to edge; a question and the command menu keep their margin.

New tokens: `--inset-fluid-s|m|l` (2, 4, 8%), `--inset-side-s|m|l|xl` (16, 24, 28, 32%), `--c-dialog-<size>-width`, `--c-dialog-text-max-width`.

If your app sets `--c-dialog-<size>-min-width` or `-max-width`: they are now the floor and the cap, and content no longer widens a dialog. Set both to the same length for one fixed width. If your app passes `container` to a dialog, give that box `container-type: size`.
