import type { ComponentDoc } from './types.js';

export const textAreaDoc: ComponentDoc = {
  name: 'TextArea',
  slug: 'textarea',
  title: 'Text area',
  group: '/components/text',
  source: 'aria/textarea',
  summary: 'A text field with several lines.',
  uses: ['Users enter longer text, such as a comment.'],
  alternatives: [
    { need: 'One line', use: '`TextField`' },
    { need: 'Text that can also be dropped', use: '`TextDropArea`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`rows` sets the number of visible lines.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The label is the accessible name. `description` and `errorMessage` are announced with the field.',
  ],
  properties: {
    main: ['label', 'rows'],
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
          'labelActions',
        ],
      },
      {
        title: 'Advanced',
        names: ['validationDependencies', 'inputRef', 'className'],
      },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange` and `maxLength`, are passed to React Aria's [TextField](https://react-aria.adobe.com/TextField), which also documents the keyboard interaction.",
};
