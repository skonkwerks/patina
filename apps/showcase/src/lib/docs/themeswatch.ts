import type { ComponentDoc } from './types.js';

export const themeSwatchDoc: ComponentDoc = {
  name: 'ThemeSwatch',
  slug: 'themeswatch',
  title: 'Theme swatch',
  group: '/components/navigation',
  source: 'themeswatch',
  summary: 'A strip of the colors of a theme.',
  uses: [
    'A custom theme selector displays the colors of each theme, such as in a menu or on a settings page.',
  ],
  alternatives: [
    { need: 'A button with a menu of themes', use: '`ThemePicker`' },
    { need: 'A single color', use: '`ColorSwatch`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The swatch fills its container. Set the size on the container or with `className`. The CSS file of the theme must be imported.',
      file: 'basic',
    },
    {
      title: 'Number of colors',
      text: '`colorCount` is from `1` to `10`. Each theme defines its colors and their order with `--patina-swatch-1` to `--patina-swatch-10` in its CSS file. A color that is not defined has a default: the primary color, the canvas, the text of the canvas, then the chart colors.',
      file: 'colorcount',
    },
    {
      title: 'Theme selector for a page',
      text: 'A custom selector of `GridListTile`s, such as for a settings page. It reads and sets `data-patina-theme` on the `html` element, so it changes the theme of this site.',
      file: 'selector',
    },
  ],
  interactions: [],
  accessibility: [
    'The swatch is hidden from assistive technology. Display the name of the theme next to it.',
    'The colors are preserved in forced colors mode.',
  ],
  properties: { main: ['theme', 'colorCount', 'className'], groups: [] },
};
