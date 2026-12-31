import type { ComponentDoc } from './types.js';

export const themePickerDoc: ComponentDoc = {
  name: 'ThemePicker',
  slug: 'themepicker',
  title: 'Theme picker',
  group: '/components/navigation',
  source: 'composites/themepicker',
  summary: 'An icon button that opens a menu of color themes.',
  uses: ['Users select the color theme of the application.'],
  alternatives: [
    { need: 'Light and dark modes', use: '`ThemeMode`' },
    { need: 'A theme setting in a form', use: '`Select`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The application stores the theme and sets it as `data-patina-theme` on the `html` element. This example does not change the page.',
      file: 'basic',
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
    groups: [{ title: 'Layout', names: ['className'] }],
  },
  functions: ['themeInUse'],
  types: ['ThemeOption'],
};
