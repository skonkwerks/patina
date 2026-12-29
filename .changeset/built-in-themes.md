---
'@skonkwerks/patina': patch
---

Built-in themes: `theme.css` maps the color tokens to `--patina-clr-*` variables, which take each mode's value from a theme's `--patina-light-*` and `--patina-dark-*`, and five themes ship (Patina, Catppuccin, Nord, Rosé Pine and Primer), each under its own `data-patina-theme`, or all of them through `themes/all.css`. A part of the page takes another theme or the dark mode at any depth. A theme of an app's own is a copy of one with its own name and colors. `ThemePicker` lets people choose among the themes the app offers, built-in, its own or both, and `themeInUse` gives the theme in use from their choice and the app's default; the app remembers the choice, as it does the mode.
