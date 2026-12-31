import type { ComponentDoc } from './types.js';

export const toolbarDoc: ComponentDoc = {
  name: 'Toolbar',
  slug: 'toolbar',
  title: 'Toolbar',
  group: '/components/actions',
  source: 'aria/toolbar',
  summary: 'A row or column of controls with a single tab stop.',
  uses: [
    'Several controls act on the same content, such as the formatting of a text.',
  ],
  alternatives: [
    { need: 'A few independent buttons', use: '`Button`s without a toolbar' },
    { need: 'Actions for selected items', use: '`SelectionTray`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`ToolbarGroup` names related controls. `Separator` displays a line between groups.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required for the toolbar and each group.',
    'Arrow keys move focus between the controls, and `Tab` leaves the toolbar.',
  ],
  properties: { main: ['aria-label', 'className'], groups: [] },
  inherited:
    "Other properties, such as `orientation`, are passed to React Aria's [Toolbar](https://react-aria.adobe.com/Toolbar), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'ToolbarGroup',
      summary: 'Groups related controls.',
      properties: { main: ['aria-label', 'children', 'className'], groups: [] },
    },
  ],
};
