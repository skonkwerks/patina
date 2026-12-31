import type { ComponentDoc } from './types.js';

export const selectionTrayDoc: ComponentDoc = {
  name: 'SelectionTray',
  slug: 'selectiontray',
  title: 'Selection tray',
  group: '/components/media',
  source: 'composites/selectiontray',
  summary:
    'Displays the items selected for a common action, such as a comparison, with the number of items that can still be added.',
  uses: [
    'Items are collected from different places, such as several pages, before an action applies to all of them.',
    'The number of items is limited, and the selection must remain visible.',
  ],
  alternatives: [
    {
      need: 'Selection within one table or list',
      use: 'The selection of `Table` or `GridList`',
    },
    { need: 'A brief message with an action', use: '`showToast`' },
    { need: 'Form values', use: '`MultiSelect`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`items` is controlled: update it in `onRemove`, and clear it in `onClose`. In an application, render the tray in the `tray` slot of `AppShell`, so that it does not cover the page.',
      file: 'basic',
    },
    {
      title: 'Controlled expansion',
      text: 'The tray manages its expansion unless `isExpanded` and `onExpandedChange` are set, such as to collapse it when the page changes.',
      file: 'expanded',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        { input: 'Expand button', result: 'Displays or hides the cards.' },
        { input: 'Remove button of a card', result: 'Calls `onRemove`.' },
        { input: 'Close button', result: 'Calls `onClose`.' },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result:
            'Moves focus to the action, the buttons and the list of cards, which is a single tab stop.',
        },
        { input: 'Arrow keys', result: 'Move focus between the cards.' },
        {
          input: '`Delete` or `Backspace` on a card',
          result: 'Calls `onRemove`.',
        },
      ],
    },
  ],
  accessibility: [
    '`title` names the tray, which is a `region`.',
    'Added and removed items are announced through a live region. Adding an item does not move focus.',
    'After a card is removed, focus moves to an adjacent card. When the tray closes, focus returns to its previous position.',
    'The maximum is not enforced by the tray. Disable the control that adds items and explain why with `disabledReason`.',
    'A modal dialog makes the page inert, including the tray. Render a separate tray inside the dialog, with `layer="overlay"`.',
  ],
  properties: {
    main: ['title', 'items', 'maxCount', 'action', 'onRemove', 'onClose'],
    groups: [
      {
        title: 'Expansion',
        isOpen: true,
        names: ['isExpanded', 'defaultExpanded', 'onExpandedChange'],
      },
      { title: 'Layout', isOpen: true, names: ['layer', 'className'] },
    ],
  },
  words: {
    group: 'selectionTray',
    example:
      "<I18nProvider messages={{ selectionTray: { itemsLabel: 'Selected items' } }}>\n  <App />\n</I18nProvider>",
  },
};
