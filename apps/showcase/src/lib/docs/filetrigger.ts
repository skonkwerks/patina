import type { ComponentDoc } from './types.js';

export const fileTriggerDoc: ComponentDoc = {
  name: 'FileTrigger',
  slug: 'filetrigger',
  title: 'File trigger',
  group: '/components/media',
  source: 'aria/filetrigger',
  summary: 'Opens the file dialog of the browser when a button is pressed.',
  uses: ['A custom button selects files.'],
  alternatives: [
    { need: 'A button with a list of the selected files', use: '`FilePicker`' },
    { need: 'An area for dropping files', use: '`DropZone`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onSelect` receives the selected files. `acceptedFileTypes` restricts them.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['The button provides the accessible name.'],
  properties: { main: ['ref'], groups: [] },
  inherited:
    "Other properties, such as `onSelect`, `acceptedFileTypes`, `allowsMultiple` and `acceptDirectory`, are passed to React Aria's [FileTrigger](https://react-aria.adobe.com/FileTrigger), which also documents the keyboard interaction.",
};
