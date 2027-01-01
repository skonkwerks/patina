import type { ComponentDoc } from './types.js';

export const useSidePanelDoc: ComponentDoc = {
  name: 'useSidePanel',
  slug: 'sidepanel',
  title: 'useSidePanel',
  group: '/components/hooks',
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
      text: 'The page calls `useSidePanel`. The value passed to `toggle` identifies the item, and is the `key` of the form, so each item has its own form state. The form calls `useSidePanelHold`, because it knows when a save is pending, so the panel cannot be closed or replaced until then. `isHeld` disables the other buttons meanwhile. `close` closes the panel after the save. `toggle` opens another item, or closes the panel when it displays the same one.',
      file: 'edit',
    },
    {
      title: 'Items deleted elsewhere',
      text: '`useCloseSidePanelWhenGone` closes the panel when the displayed item is no longer in the data. Set its second argument only when the data is loaded, otherwise the panel closes during loading.',
      file: 'gone',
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
    'Focus moves to the close button when the panel opens, and returns to `trigger` when it closes. If `trigger` was removed, focus moves to the page heading. When other content replaces the displayed content, focus does not move.',
    'Set `aria-expanded` and `aria-controls` on the button that opens the panel. With a button for each item, compare `surface` with the item for `aria-expanded`.',
    'Use `useSidePanelHold` while the content has a pending operation. Without it, the user can close the panel or open other content before the result is displayed.',
  ],
  properties: { main: [], groups: [] },
  functions: ['useSidePanel', 'useSidePanelHold', 'useCloseSidePanelWhenGone'],
  types: ['UseSidePanelResult', 'SidePanelOpening', 'SidePanelClosing'],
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
