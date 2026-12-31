import type { ComponentDoc } from './types.js';

export const tagGroupDoc: ComponentDoc = {
  name: 'TagGroup',
  slug: 'taggroup',
  title: 'Tag group',
  group: '/components/choices',
  source: 'aria/taggroup',
  summary: 'A group of labels that can be removed, selected or pressed.',
  uses: ['Users remove applied filters or assigned labels.'],
  alternatives: [
    { need: 'A label without interaction', use: '`Chip`' },
    { need: 'Entering labels as text', use: '`TokenField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Set `onRemove` to display remove buttons.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The group has a single tab stop. `Delete` and `Backspace` remove the focused tag.',
  ],
  properties: {
    main: ['label', 'children'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'errorMessage'],
      },
      {
        title: 'Content and layout',
        isOpen: true,
        names: ['emptyLabel', 'className'],
      },
    ],
  },
  inherited:
    "Other properties, such as `items`, `onRemove` and `selectionMode`, are passed to React Aria's [TagGroup](https://react-aria.adobe.com/TagGroup), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'Tag',
      summary: 'A label of the group.',
      properties: { main: ['children'], groups: [] },
    },
  ],
};
