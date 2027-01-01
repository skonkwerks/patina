import type { ComponentDoc } from './types.js';

export const useFileDropDoc: ComponentDoc = {
  name: 'useFileDrop',
  slug: 'usefiledrop',
  title: 'useFileDrop',
  group: '/components/hooks',
  source: 'aria/draganddrop',
  summary:
    'A hook that accepts files dropped on a collection, such as `GridList` or `MediaStrip`.',
  uses: ['Files are added to a list by dropping them anywhere on it.'],
  alternatives: [
    { need: 'A separate area for dropping files', use: '`DropZone`' },
    { need: 'Selecting files without dropping', use: '`FilePicker`' },
    {
      need: 'Reordering items or dragging them between lists',
      use: '`useDragAndDrop`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass the returned value to the `fileDrop` property. `onDropError` receives the reason when a drop contains no usable file: `no-files` for text or links, `too-many` for several files without `allowsMultiple`, or `read-failed`.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Drag files over the collection',
          result: 'Highlights the collection.',
        },
        {
          input: 'Drop files',
          result:
            'Calls `onFiles`, or `onDropError` when the drop contains no usable file.',
        },
      ],
    },
  ],
  accessibility: [
    'Files cannot be dropped with the keyboard. Also provide a `FilePicker` or `FilePickerButton`.',
    'Display the reason from `onDropError` in an element with `role="alert"`.',
  ],
  properties: { main: [], groups: [] },
  types: ['UseFileDropOptions', 'FileDrop'],
  functions: ['useFileDrop'],
};
