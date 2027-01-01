---
'@skonkwerks/patina': patch
---

Add the Dracula theme: Dracula in the dark mode and Alucard, its official light theme, in the light mode, with a purple accent and high contrast: `themes/dracula.css`, taken with `data-patina-theme='dracula'` and listed in `BUILT_IN_THEMES`. An app that offers `BUILT_IN_THEMES` as it is and imports the themes' stylesheets one by one imports this one too.

`BUILT_IN_THEMES` is in alphabetical order, and a `ThemePicker` lists them so. An app's own list keeps its own order.
