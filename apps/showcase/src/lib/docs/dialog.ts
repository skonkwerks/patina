import type { ComponentDoc } from './types.js';

export const dialogDoc: ComponentDoc = {
  name: 'Dialog',
  slug: 'dialog',
  title: 'Dialog',
  group: '/components/overlays',
  source: 'aria/dialog',
  summary: 'A window over the page for a short task.',
  uses: ['Users complete a short task without leaving the page.'],
  alternatives: [
    { need: 'A confirmation', use: '`Confirmation` or `AlertDialog`' },
    { need: 'A long form', use: 'A page' },
    { need: 'Details beside the page', use: '`SidePanel`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`DialogTrigger` connects the button and the `DialogModal`. `DialogCancel` closes the dialog.',
      file: 'basic',
    },
    {
      title: 'Panel at the edge',
      text: '`placement="right"` displays the dialog with the height of the window.',
      file: 'right',
    },
  ],
  interactions: [],
  accessibility: [
    '`title` is the accessible name.',
    'Focus moves into the dialog and returns to the button when it closes.',
  ],
  properties: {
    main: ['title', 'closeLabel', 'children'],
    groups: [
      {
        title: 'Header',
        isOpen: true,
        names: ['description', 'headerContent', 'headerActions'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `role`, are passed to React Aria's [Modal](https://react-aria.adobe.com/Modal), which also documents the keyboard interaction. `DialogTrigger` is exported from React Aria unchanged.",
  parts: [
    {
      name: 'DialogModal',
      summary: 'The modal container.',
      properties: {
        main: ['placement'],
        groups: [
          {
            title: 'Closing',
            isOpen: true,
            names: ['isDismissable', 'isDismissDisabled'],
          },
          { title: 'Layout', names: ['className'] },
        ],
      },
    },
  ],
  types: ['DialogRenderProps', 'DialogCloseOptions'],
};
