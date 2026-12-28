---
'@skonkwerks/patina': patch
---

Visually hidden text no longer makes a page taller than the window. `AppShell`'s main area now frames it, whether React Aria's or an app's `sr-only` text, and `Calendar`, `RangeCalendar`, `DropZone` and `DropTarget` frame their own, so a long page can no longer be scrolled past the shell.
