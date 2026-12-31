import type { ComponentDoc } from './types.js';

export const dropZoneDoc: ComponentDoc = {
  name: 'DropZone',
  slug: 'dropzone',
  title: 'Drop zone',
  group: '/components/media',
  source: 'composites/dropzone',
  summary:
    'An area that accepts dropped files, with a button that opens the file dialog.',
  uses: ['Uploading files is the main action of a page or form.'],
  alternatives: [
    { need: 'Selecting files with a button only', use: '`FilePicker`' },
    { need: 'Dropping files on a list', use: '`GridList` with `useFileDrop`' },
    { need: 'Dropping text', use: '`TextDropArea`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onFiles` receives dropped and selected files. Display rejected drops from `onDropError`.',
      file: 'basic',
    },
    {
      title: 'Single file',
      text: 'With `allowsMultiple={false}`, dropping several files is rejected.',
      file: 'single',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Drop files on the area',
          result:
            'Calls `onFiles`, or `onDropError` when the drop is rejected.',
        },
        { input: 'Press the button', result: 'Opens the file dialog.' },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Enter` or `Space` on the button',
          result: 'Opens the file dialog.',
        },
      ],
    },
  ],
  accessibility: [
    'The button makes the component usable without dragging.',
    'Display errors in an element with `role="alert"`.',
  ],
  properties: {
    main: ['title', 'chooseLabel', 'onFiles', 'onDropError'],
    groups: [
      {
        title: 'Files',
        isOpen: true,
        names: ['acceptedFileTypes', 'allowsMultiple'],
      },
      {
        title: 'Content and state',
        isOpen: true,
        names: ['description', 'isDisabled'],
      },
      { title: 'Layout', names: ['className', 'ref'] },
    ],
  },
};
