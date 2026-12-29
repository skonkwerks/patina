---
'@skonkwerks/patina': patch
---

`ScrollArea`: a small area that scrolls, such as a rail of years beside a timeline, under a thin scrollbar Patina draws in place of the browser's, shown while the pointer is over it, while it scrolls and while the keyboard is in it, and hidden at rest; with a pointer that hovers alone, so a touch screen and forced colors keep the browser's own. Give it `aria-label` when its content holds nothing the keyboard reaches. The sidebar's list and the lists of `Select`, `ComboBox`, `Menu`, `Submenu`, `CommandPalette` and `MultiSelect` draw the same scrollbar, which never takes the focus from the list.
