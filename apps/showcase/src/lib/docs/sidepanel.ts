import type { ComponentDoc } from './types.js';

export const useSidePanelDoc: ComponentDoc = {
  name: 'useSidePanel',
  slug: 'sidepanel',
  title: 'Side panel',
  group: '/components/navigation',
  source: 'composites/sidepanel',
  summary:
    'A hook that displays content beside the page, in the side panel of `AppShell`.',
  uses: [
    'Users view the help of a page or edit an item while the page remains visible and usable.',
  ],
  alternatives: [
    { need: 'A task that must be completed first', use: '`Dialog`' },
    { need: 'A short explanation of one element', use: '`Popover`' },
    {
      need: 'The display preferences of a table',
      use: '`CollectionPreferences`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`toggle` opens and closes the panel. `render` displays the content in it.',
      file: 'basic',
    },
    {
      title: 'Editing an item',
      text: 'The value passed to `open` identifies the item. `close` closes the panel after the form is saved.',
      file: 'edit',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Escape` in the panel',
          result:
            'Closes the panel and returns focus to the element that opened it.',
        },
      ],
    },
  ],
  accessibility: [
    'The panel is a complementary landmark named by its title. It is not modal.',
    'Focus moves to the close button when the panel opens, and returns to `trigger` when it closes.',
    'Set `aria-expanded` and `aria-controls` on the button that opens the panel.',
  ],
  properties: { main: [], groups: [] },
  functions: [
    'useSidePanel',
    'useSidePanelHold',
    'useCloseSidePanelWhenGone',
    'useSidePanelState',
  ],
  types: [
    'UseSidePanelResult',
    'SidePanelOpening',
    'SidePanelClosing',
    'SidePanelState',
  ],
  parts: [
    {
      name: 'SidePanel',
      summary: 'Displays the panel in a custom shell. `AppShell` includes it.',
      properties: { main: ['closeLabel'], groups: [] },
    },
    {
      name: 'SidePanelProvider',
      summary: 'Provides the state in a custom shell. `AppShell` includes it.',
      properties: { main: ['children'], groups: [] },
    },
  ],
};
