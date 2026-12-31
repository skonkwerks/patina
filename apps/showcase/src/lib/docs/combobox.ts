import type { ComponentDoc } from './types.js';

export const comboBoxDoc: ComponentDoc = {
  name: 'ComboBox',
  slug: 'combobox',
  title: 'Combo box',
  group: '/components/choices',
  source: 'aria/combobox',
  summary: 'A text field that filters a list of options in a popover.',
  uses: ['Users select from a long list and know part of the name.'],
  alternatives: [
    { need: 'A short list', use: '`Select`' },
    { need: 'Several options with a summary', use: '`MultiSelect`' },
    { need: 'Commands', use: '`CommandPalette`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'With `defaultItems`, options are filtered by their text.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The number of matching options is announced.',
    '`noMatchesLabel` is required.',
  ],
  properties: {
    main: ['label', 'children', 'noMatchesLabel'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: [
          'description',
          'optionalText',
          'info',
          'errorMessage',
          'placeholder',
          'valuePlaceholder',
        ],
      },
      { title: 'Loading', isOpen: true, names: ['isPending', 'pendingText'] },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `defaultItems`, `value`, `onChange` and `selectionMode`, are passed to React Aria's [ComboBox](https://react-aria.adobe.com/ComboBox), which also documents the keyboard interaction.",
};
