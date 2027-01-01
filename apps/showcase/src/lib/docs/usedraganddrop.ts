import type { ComponentDoc } from './types.js';

export const useDragAndDropDoc: ComponentDoc = {
  name: 'useDragAndDrop',
  slug: 'usedraganddrop',
  title: 'useDragAndDrop',
  group: '/components/hooks',
  source: 'aria/draganddrop',
  summary:
    'The drag and drop hook of React Aria for collections, exported by Patina unchanged.',
  uses: [
    'Items of a `GridList`, `Table`, `Tree` or `ListBox` are reordered, or moved between lists.',
  ],
  alternatives: [
    { need: 'Dropping files on a collection', use: '`useFileDrop`' },
    { need: 'Arranging tiles of different sizes', use: '`Board`' },
  ],
  examples: [
    {
      title: 'Reordering a list',
      text: 'Pass `dragAndDropHooks` to the collection. `GridListRow` displays `dragHandle`, which is required for keyboard users.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Right arrow` on a row',
          result: 'Moves focus to the drag handle.',
        },
        { input: '`Enter` on the drag handle', result: 'Starts dragging.' },
        {
          input: '`Up arrow` or `Down arrow`',
          result: 'Moves to the next drop position.',
        },
        { input: '`Enter`', result: 'Drops the item.' },
        { input: '`Escape`', result: 'Cancels dragging.' },
      ],
    },
  ],
  accessibility: [
    'Each item requires a button with `slot="drag"` and an accessible name.',
    'React Aria announces the drop positions to screen readers.',
  ],
  properties: { main: [], groups: [] },
  inherited:
    "The options and the returned value are documented in React Aria's [Drag and Drop](https://react-aria.adobe.com/dnd).",
};
