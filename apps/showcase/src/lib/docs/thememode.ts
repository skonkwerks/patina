import type { ComponentDoc } from './types.js';

export const themeModeDoc: ComponentDoc = {
  name: 'ThemeMode',
  slug: 'thememode',
  title: 'Theme mode',
  group: '/components/navigation',
  source: 'composites/thememode',
  summary:
    'An icon button that switches between the system, light and dark modes.',
  uses: [
    'Users select a light or dark appearance, or follow the operating system.',
  ],
  alternatives: [
    { need: 'Color themes', use: '`ThemePicker`' },
    { need: 'A mode setting in a form', use: '`RadioGroup`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The application stores the mode and sets the class name `light` or `dark` on the `html` element. This example does not change the page.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Enter` or `Space`',
          result: 'Selects the next mode, in the order system, light and dark.',
        },
      ],
    },
  ],
  accessibility: [
    'The description of the button contains the current and the next mode.',
    'The accessible name is displayed in a tooltip and does not change.',
  ],
  properties: {
    main: [
      'aria-label',
      'mode',
      'onModeChange',
      'systemLabel',
      'lightLabel',
      'darkLabel',
    ],
    groups: [{ title: 'Layout', names: ['className'] }],
  },
  words: {
    group: 'themeMode',
    example:
      '<I18nProvider messages={{ themeMode: { modeText: (current, next) => `${current}. Press for ${next}` } }}>\n  <App />\n</I18nProvider>',
  },
};
