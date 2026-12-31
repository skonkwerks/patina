import type { ComponentDoc } from './types.js';

export const tokenFieldDoc: ComponentDoc = {
  name: 'TokenField',
  slug: 'tokenfield',
  title: 'Token field',
  group: '/components/text',
  source: 'aria/tokenfield',
  summary: 'A text field whose value contains tokens.',
  uses: ['Users enter text with mentions, or a list of tags.'],
  alternatives: [
    { need: 'Displaying and removing labels', use: '`TagGroup`' },
    { need: 'Selecting several known options', use: '`MultiSelect`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`TokenFieldValue` contains text and token segments. `children` renders each token.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Either `label` or `aria-label` is required.'],
  properties: {
    main: ['label', 'children'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'placeholder'],
      },
      { title: 'Advanced', names: ['inputRef', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value` and `onChange`, are passed to React Aria's [TokenField](https://react-aria.adobe.com/TokenField), which also documents the keyboard interaction. `TokenFieldValue` is exported from React Aria unchanged. `TokenFieldSegment`, `TokenSegment` and `TextSegment` are the types of its segments.",
  parts: [
    {
      name: 'Token',
      summary: 'A token in the value.',
      properties: { main: ['children'], groups: [] },
    },
  ],
};
