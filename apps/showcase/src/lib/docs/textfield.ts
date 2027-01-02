import type { ComponentDoc } from './types.js';

export const textFieldDoc: ComponentDoc = {
  name: 'TextField',
  slug: 'textfield',
  title: 'Text field',
  group: '/components/text',
  source: 'aria/textfield',
  summary: 'A single-line text field.',
  uses: ['Users enter short text, such as a name or an address.'],
  alternatives: [
    { need: 'Several lines', use: '`TextArea`' },
    { need: 'A number', use: '`NumberField`' },
    { need: 'A search', use: '`SearchField`' },
    { need: 'A password', use: '`PasswordField`' },
    { need: 'A verification code', use: '`OneTimeCodeField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Patina adds `label`, `description`, `errorMessage`, `optionalText` and `info`.',
      file: 'basic',
    },
    {
      title: 'Validation',
      text: 'With `isRequired` or `validate`, errors are displayed when the form is submitted. `errorMessage` displays an error immediately.',
      file: 'error',
    },
  ],
  interactions: [],
  accessibility: [
    'The label is the accessible name. `description` and `errorMessage` are announced with the field.',
  ],
  properties: {
    main: ['label'],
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
        ],
      },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `type` and `isRequired`, are passed to React Aria's [TextField](https://react-aria.adobe.com/TextField), which also documents the keyboard interaction.",
};
