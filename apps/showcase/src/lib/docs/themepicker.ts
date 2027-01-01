import type { ComponentDoc } from './types.js';

export const themePickerDoc: ComponentDoc = {
  name: 'ThemePicker',
  slug: 'themepicker',
  title: 'Theme picker',
  group: '/components/themes',
  source: 'composites/themepicker',
  summary: 'An icon button that opens a menu of color themes.',
  uses: ['Users select the color theme of the application.'],
  alternatives: [
    { need: 'Light and dark modes', use: '`ThemeMode`' },
    { need: 'A theme setting in a form', use: '`Select`' },
    { need: 'A custom theme selector', use: '`ThemeSwatch`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The application sets the theme as `data-patina-theme` on the `html` element, and stores it to restore it on the next visit. This example changes the theme of this site.',
      file: 'basic',
    },
    {
      title: 'Swatches',
      text: '`hasSwatches` displays the colors of each theme after its name, and `colorCount` sets their number. The CSS file of every theme must be imported, such as with `themes/all.css`.',
      file: 'swatches',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Enter`, `Space` or `Arrow Down`',
          result: 'Opens the menu.',
        },
        {
          input: '`Enter` or `Space` on a theme',
          result: 'Selects the theme.',
        },
      ],
    },
  ],
  accessibility: [
    'The current theme is the description of the button.',
    'The accessible name is displayed in a tooltip.',
  ],
  properties: {
    main: ['aria-label', 'themes', 'theme', 'onThemeChange'],
    groups: [
      {
        title: 'Swatches',
        isOpen: true,
        names: ['hasSwatches', 'colorCount'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  functions: ['themeInUse'],
  types: ['ThemeOption'],
};
