import type { ComponentDoc } from './types.js';

export const collectionPreferencesDoc: ComponentDoc = {
  name: 'CollectionPreferences',
  slug: 'collectionpreferences',
  title: 'Collection preferences',
  group: '/components/collections',
  source: 'composites/collectionpreferences',
  summary:
    'A button that opens the display preferences of a table in the side panel.',
  uses: [
    'Users adjust the page size, line wrapping or density of a table, and the choice persists between sessions.',
  ],
  alternatives: [
    { need: 'A single display option', use: '`Toggle` or `Switch`' },
    { need: 'Settings of the application', use: '`Form` on a settings page' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`preferences` is controlled and determines which options are displayed. Pass the values to `Table` and `useCollection`. The component requires an `AppShell`.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Side panel',
      rows: [
        {
          input: 'Save',
          result:
            'Calls `onConfirm` and closes the panel. Disabled while nothing has changed.',
        },
        {
          input: 'Cancel, `Escape` or the close button',
          result:
            'Closes the panel and discards the changes. Focus returns to the button.',
        },
      ],
    },
  ],
  accessibility: [
    'The button has a tooltip with its accessible name, and indicates whether the panel is open.',
    'Set `aria-label` when a page contains several tables, such as "Invoice preferences".',
  ],
  properties: {
    main: ['preferences', 'onConfirm'],
    groups: [
      { title: 'Options', isOpen: true, names: ['pageSizeOptions'] },
      { title: 'Labels', isOpen: true, names: ['aria-label', 'title'] },
    ],
  },
  words: {
    group: 'collectionPreferences',
    example:
      "<I18nProvider messages={{ collectionPreferences: { triggerLabel: 'Display options' } }}>\n  <App />\n</I18nProvider>",
  },
};
