---
'@skonkwerks/patina': patch
---

Add `Board`, `BoardItem` and `BoardPalette`: a dashboard whose charts, tables and figures a person moves, resizes, removes and adds, with the mouse, a finger, the keyboard or presses alone. The layout is plain data the app saves, `parseBoardLayout` reads it back, and a narrower screen keeps its own arrangement. The board shows its cells while an item is moved or resized, with the ones it will take lit. `IconToggle` takes a `ref`.
