---
'@skonkwerks/patina': patch
---

`Select`'s list now scrolls inside its popover and stops at 18rem, as `ComboBox`'s does, so the keyboard moving past its edge scrolls it by a row instead of jumping a page; and a long `Menu` or `Submenu` scrolls inside its popover instead of running past it. For an app that extends or composes these looks: `selectStyles`' and `menuStyles`' padding is now the list's and the menu's, which scroll (`selectStyles`' list also carries the `max-h-72`), and their popovers have none.
