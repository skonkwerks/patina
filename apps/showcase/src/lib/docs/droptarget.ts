import type { ComponentDoc } from './types.js';

export const dropTargetDoc: ComponentDoc = {
  name: 'DropTarget',
  slug: 'droptarget',
  title: 'Drop target',
  group: '/components/media',
  source: 'aria/droptarget',
  summary: 'An area that accepts dropped files around existing content.',
  uses: ['Files can be dropped on content that is already on the page.'],
  alternatives: [
    { need: 'A visible area for files', use: '`DropZone`' },
    {
      need: 'Files dropped on a list',
      use: '`GridList` with file dropping enabled',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Provide a button in the area for users who do not drag files.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Always provide an alternative to dragging, such as `FileTrigger`.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `getDropOperation`, `onDrop` and `isDisabled`, are passed to React Aria's [DropZone](https://react-aria.adobe.com/DropZone), which also documents the keyboard interaction.",
};
