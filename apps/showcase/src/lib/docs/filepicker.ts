import type { ComponentDoc } from './types.js';

export const filePickerDoc: ComponentDoc = {
  name: 'FilePicker',
  slug: 'filepicker',
  title: 'File picker',
  group: '/components/actions',
  source: 'composites/filepicker',
  summary:
    'Opens the file dialog of the operating system when its child is pressed.',
  uses: ['Users select files with a button.'],
  alternatives: [
    { need: 'Dropping files as well', use: '`DropZone`' },
    { need: 'Dropping files on a list', use: '`GridList` with `useFileDrop`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The child is the element that opens the dialog.',
      file: 'basic',
    },
    {
      title: 'File picker button',
      text: '`FilePickerButton` combines the picker with a `Button`.',
      file: 'button',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [{ input: '`Enter` or `Space`', result: 'Opens the file dialog.' }],
    },
  ],
  accessibility: [
    'The child provides the accessible name.',
    'Display the selected files as text, because the button does not announce them.',
  ],
  properties: {
    main: ['children', 'onFiles'],
    groups: [
      {
        title: 'Files',
        isOpen: true,
        names: ['acceptedFileTypes', 'allowsMultiple'],
      },
      { title: 'State', isOpen: true, names: ['isDisabled'] },
    ],
  },
  parts: [
    {
      name: 'FilePickerButton',
      summary: 'A button that opens the file dialog.',
      properties: {
        main: ['label', 'onFiles'],
        groups: [
          {
            title: 'Files',
            isOpen: true,
            names: ['acceptedFileTypes', 'allowsMultiple'],
          },
          { title: 'State', isOpen: true, names: ['isDisabled', 'isPending'] },
          { title: 'Appearance', names: ['size', 'ref'] },
        ],
      },
    },
  ],
};
