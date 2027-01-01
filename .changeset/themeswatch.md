---
'@skonkwerks/patina': patch
---

`ThemeSwatch` is a strip of a theme's colors, for a theme selector of your own: it takes the theme's `id` and how many colors to show (`colorCount`), fills what holds it, and follows the light or dark mode. Each theme's stylesheet names the colors that define it, in order, as `--patina-swatch-1` to `--patina-swatch-10`; a theme of your own can do the same, or take the defaults.

`ThemePicker` takes `hasSwatches`, which shows each theme's swatch after its name in the menu, and `colorCount`. Without them the menu lists the names alone, as before.

A theme that gives no chart colors, on a part of a page with another theme, has the default chart colors there. It took those of the page's theme.
