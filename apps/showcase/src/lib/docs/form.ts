import type { ComponentDoc } from './types.js';

export const formDoc: ComponentDoc = {
  name: 'Form',
  slug: 'form',
  title: 'Form',
  group: '/components/forms',
  source: 'aria/form',
  summary: 'A form with fields, an error and actions.',
  uses: ['Users enter and submit several values.'],
  alternatives: [
    {
      need: 'Settings that take effect immediately',
      use: '`Switch` without a form',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onSubmit` is called when all fields are valid. Submit the empty form to display the errors.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The first invalid field receives focus.',
    'Render `errorText` as an `Alert`, which is announced.',
  ],
  properties: {
    main: ['onSubmit', 'actions', 'errorText'],
    groups: [{ title: 'Layout', names: ['className'] }],
  },
  inherited:
    "Other properties, such as `validationErrors` and `validationBehavior`, are passed to React Aria's [Form](https://react-aria.adobe.com/Form), which also documents the keyboard interaction.",
};
