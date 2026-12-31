import type { ComponentDoc } from './types.js';

export const treeDoc: ComponentDoc = {
  name: 'Tree',
  slug: 'tree',
  title: 'Tree',
  group: '/components/collections',
  source: 'aria/tree',
  summary: 'A list of nested items that can be expanded and collapsed.',
  uses: ['Users browse a hierarchy, such as folders and files.'],
  alternatives: [
    { need: 'Navigation of an application', use: '`NavigationTree`' },
    { need: 'A flat list', use: '`GridList`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`TreeItem`s are nested as children.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required.',
    '`Arrow Right` and `Arrow Left` expand and collapse items.',
  ],
  properties: { main: ['aria-label', 'className'], groups: [] },
  inherited:
    "Other properties, such as `selectionMode`, `defaultExpandedKeys` and `onAction`, are passed to React Aria's [Tree](https://react-aria.adobe.com/Tree), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'TreeItem',
      summary: 'An item of the tree.',
      properties: {
        main: ['title', 'children'],
        groups: [
          {
            title: 'Content',
            isOpen: true,
            names: ['badges', 'metadata', 'openAction'],
          },
        ],
      },
    },
  ],
};
