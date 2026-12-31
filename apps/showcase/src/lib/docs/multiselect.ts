import type { ComponentDoc } from './types.js';

export const multiSelectDoc: ComponentDoc = {
  name: 'MultiSelect',
  slug: 'multiselect',
  title: 'Multi-select',
  group: '/components/choices',
  source: 'composites/multiselect',
  summary: 'Selects any number of options from a searchable list in a popover.',
  uses: [
    'Several options can be selected, from a list that is too long to display.',
  ],
  alternatives: [
    { need: 'A single option', use: '`Select` or `ComboBox`' },
    { need: 'A few options that fit the page', use: '`CheckboxGroup`' },
    { need: 'Text values entered by the user', use: '`TokenField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`selectedKeys` is controlled. `summary` describes the selection in the closed field.',
      file: 'basic',
    },
    {
      title: 'Description and optional field',
      text: 'The field supports the header properties shared by all fields.',
      file: 'field',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Enter` or `Space` on the field',
          result: 'Opens the popover and focuses the search field.',
        },
        {
          input: 'Arrow keys in the list',
          result: 'Move focus between the options.',
        },
        {
          input: '`Enter` or `Space` on an option',
          result: 'Selects or deselects the option.',
        },
        {
          input: '`Escape`',
          result: 'Closes the popover and keeps the selection.',
        },
      ],
    },
  ],
  accessibility: [
    'A visible `label` or an `aria-label` is required. The field is announced with its name and `summary`.',
    '`summary` must describe an empty selection as well, such as "Any team".',
    'The clear button stays focusable when nothing is selected, and displays `clearDisabledReason`.',
  ],
  properties: {
    main: [
      'label',
      'aria-label',
      'options',
      'selectedKeys',
      'onSelectionChange',
      'summary',
      'searchLabel',
      'noMatchesLabel',
      'clearLabel',
      'clearDisabledReason',
    ],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'isDisabled'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
};
