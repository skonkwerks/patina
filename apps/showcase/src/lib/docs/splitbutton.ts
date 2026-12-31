import type { ComponentDoc } from './types.js';

export const splitButtonDoc: ComponentDoc = {
  name: 'SplitButton',
  slug: 'splitbutton',
  title: 'Split button',
  group: '/components/actions',
  source: 'composites/splitbutton',
  summary:
    'A primary button combined with a menu of related options or actions.',
  uses: [
    'A primary action has variants or options, and one of them is used most.',
  ],
  alternatives: [
    { need: 'Actions of equal importance', use: '`ActionMenu` or `Menu`' },
    { need: 'A value in a form', use: '`Select`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onPress` applies to the main button.',
      file: 'basic',
    },
    {
      title: 'Displaying the current option',
      text: '`menuContent` displays the value that the menu sets.',
      file: 'value',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        { input: '`Tab`', result: 'Moves focus between the two buttons.' },
        { input: '`Enter` or `Space`', result: 'Presses the focused button.' },
      ],
    },
  ],
  accessibility: [
    'The two buttons have separate accessible names. `menuLabel` names the menu button.',
    'When `menuContent` displays a value, include it in `menuLabel`.',
  ],
  properties: {
    main: ['menu', 'menuLabel'],
    groups: [
      { title: 'Menu', isOpen: true, names: ['menuContent'] },
      { title: 'State', isOpen: true, names: ['disabledReason'] },
      { title: 'Advanced', names: ['wrapAction', 'ref'] },
    ],
  },
  inherited:
    'Other properties, such as `onPress`, `isPending` and `isDisabled`, are the same as for `Button` and apply to the main button. `variant`, `tone` and `radius` are not supported.',
};
