import type { ComponentDoc } from './types.js';

export const textDropAreaDoc: ComponentDoc = {
  name: 'TextDropArea',
  slug: 'textdroparea',
  title: 'Text drop area',
  group: '/components/text',
  source: 'composites/textdroparea',
  summary: 'A multi-line text field that also accepts dropped text.',
  uses: [
    'Users drag text from another application or element into a field, and the application controls how it is inserted.',
  ],
  alternatives: [
    { need: 'Text without custom dropping', use: '`TextArea`' },
    { need: 'Dropping files', use: '`DropZone`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onTextDrop` receives the text. The application inserts it.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Drop text on the field',
          result: 'Calls `onTextDrop`, or displays `dropRefusedMessage`.',
        },
      ],
    },
  ],
  accessibility: [
    '`label` is required and names the field.',
    'Errors of a drop are announced.',
    'Dropping is an alternative to typing and pasting, which remain available.',
  ],
  properties: {
    main: [
      'label',
      'dropType',
      'onTextDrop',
      'dropErrorMessage',
      'dropRefusedMessage',
    ],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: [
          'description',
          'placeholder',
          'optionalText',
          'info',
          'labelActions',
          'rows',
        ],
      },
      {
        title: 'Validation',
        names: ['errorMessage', 'validationDependencies'],
      },
      { title: 'Layout', names: ['className', 'inputRef'] },
    ],
  },
  inherited:
    'Other properties, such as `value`, `onChange` and `isRequired`, are the same as for `TextArea`.',
};
