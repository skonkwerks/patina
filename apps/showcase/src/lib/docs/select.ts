import type { ComponentDoc } from './types.js';

export const selectDoc: ComponentDoc = {
  name: 'Select',
  slug: 'select',
  title: 'Select',
  group: '/components/choices',
  source: 'aria/select',
  summary: 'A field for selecting one option from a list in a popover.',
  uses: ['Users select one of several known options.'],
  alternatives: [
    { need: 'A few options that fit the page', use: '`RadioGroup`' },
    { need: 'A long list that users search', use: '`ComboBox`' },
    { need: 'Several options', use: '`MultiSelect`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`items` contains the data, and `children` renders each option.',
      file: 'basic',
    },
    {
      title: 'Loading options',
      text: 'While `isPending` is `true`, a progress indicator and `pendingText` are displayed.',
      file: 'pending',
    },
  ],
  interactions: [],
  accessibility: [
    'The field is announced with its label and the selected option.',
  ],
  properties: {
    main: ['label', 'items', 'children'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'errorMessage', 'count'],
      },
      { title: 'Loading', isOpen: true, names: ['isPending', 'pendingText'] },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange` and `isRequired`, are passed to React Aria's [Select](https://react-aria.adobe.com/Select), which also documents the keyboard interaction.",
};
