---
'@skonkwerks/patina': patch
---

Phones, for an app that sets `hasPhoneLayout` on its `AppShell`: below a tablet's width the sidebar's places marked `isTab` go to a tab bar along the bottom, with a Menu tab that opens every place in a sheet, `topBar` shows over the page, the page's gutter narrows, a page header's description wraps, and every dialog inside the shell opens as a sheet from the bottom edge, keeping that shape until it closes. `pageActions` stand in each page's first row. A `CommandPalette` command may return a promise, such as a navigation's: the palette holds open with the pending spinner on the command until it settles, then closes. An app without `hasPhoneLayout` is unchanged.
