import type { ComponentDoc } from './types.js';

export const mediaStripDoc: ComponentDoc = {
  name: 'MediaStrip',
  slug: 'mediastrip',
  title: 'Media strip',
  group: '/components/media',
  source: 'aria/mediastrip',
  summary:
    'A collection of picture tiles with keyboard navigation and selection, as a wrapping grid or a single row.',
  uses: ['Users browse, select or open pictures of a collection.'],
  alternatives: [
    { need: 'One picture at a time', use: '`Carousel` or `MediaViewer`' },
    { need: 'Records with text and actions', use: '`GridList`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onAction` is called when a tile is pressed.',
      file: 'basic',
    },
    {
      title: 'Selection in a row',
      text: 'Set `orientation="horizontal"` for a single row.',
      file: 'row',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        { input: 'Arrow keys', result: 'Move focus between tiles.' },
        { input: '`Enter`', result: 'Calls `onAction`.' },
        {
          input: '`Space`',
          result: 'Selects the tile when `selectionMode` is set.',
        },
        {
          input: '`Home` or `End`',
          result: 'Moves focus to the first or last tile.',
        },
      ],
    },
  ],
  accessibility: [
    'The strip requires an `aria-label`.',
    '`title` is the accessible name of a tile, and `description` its description.',
    'Set `alt=""` on pictures, because the title names the tile.',
  ],
  properties: {
    main: ['aria-label', 'emptyState'],
    groups: [
      {
        title: 'Layout',
        isOpen: true,
        names: ['orientation', 'tileWidth', 'hasCheckerboard', 'className'],
      },
      {
        title: 'Loading',
        isOpen: true,
        names: ['isPending', 'pendingText', 'error'],
      },
      { title: 'Drag and drop', names: ['fileDrop', 'dragAndDropHooks'] },
      { title: 'Advanced', names: ['allowDuplicateSelectionEvents', 'ref'] },
    ],
  },
  parts: [
    {
      name: 'MediaStripItem',
      summary: 'Displays one picture.',
      properties: {
        main: ['title', 'media'],
        groups: [
          {
            title: 'Content',
            isOpen: true,
            names: ['description', 'startContent', 'endContent', 'isCompact'],
          },
          { title: 'Reordering', names: ['dragHandle'] },
        ],
      },
    },
  ],
  inherited:
    "Other properties, such as `aria-label`, `selectionMode` and `onAction`, are the same as for `GridList`, which is based on React Aria's [GridList](https://react-aria.adobe.com/GridList).",
};
