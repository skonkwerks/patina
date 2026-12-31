---
'@skonkwerks/patina': patch
---

`SelectionTray` shows what a person has picked for one action, such as products to compare: a bar with a title, how many there are of the most there can be, the action, a control that folds it, and one that closes it and tells the app to clear what was picked (`onClose`); under them a card for each item, with its picture, name and remove control, and the places still empty. The app always renders it, and it shows while it has items. Its words are `Messages`' `selectionTray`.

`AppShell` takes `tray`, which stands under every page and takes its room from it, above the tab bar on a phone. It sets `--tray-offset` on the document's root element, and `ToastRegion` stands above it.
