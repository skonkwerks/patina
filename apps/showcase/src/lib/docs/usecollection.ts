import type { ComponentDoc } from './types.js';

export const useCollectionDoc: ComponentDoc = {
  name: 'useCollection',
  slug: 'usecollection',
  title: 'useCollection',
  group: '/components/collections',
  source: 'composites/collection',
  summary:
    'A hook that filters, sorts and paginates the rows of a table in the browser.',
  uses: [
    'All rows are available in the browser, up to a few thousand.',
    'A `Table` needs a search, sortable columns, pages, or several of these.',
  ],
  alternatives: [
    {
      need: 'Rows loaded in pages from a server',
      use: '`Table` with `TextFilter`, controlled by the application',
    },
    {
      need: 'A short list without search or sorting',
      use: '`Table` or `GridList`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass the rows and an `emptyState`. Spread `tableProps`, `filterProps` and `paginationProps` on the corresponding components.',
      file: 'basic',
    },
    {
      title: 'Initial sort and custom comparison',
      text: 'Columns sort by the field with the same `id`. `compare` replaces this comparison, such as to sort by a computed value.',
      file: 'sorting',
    },
    {
      title: 'Searched fields and no matches',
      text: '`fields` limits the search. To replace the message for a search without matches, set `emptyState` on `Table` when `matchCount` is `0`, with a button that calls `clearSearch`. Use `noMatchState` for a message without a button.',
      file: 'filtering',
    },
  ],
  interactions: [],
  accessibility: [
    '`TextFilter` announces the number of matches after the user stops typing.',
    '`clearSearch` moves focus to the page heading, because the button that calls it is removed when rows are displayed again.',
    'When rows can be selected, do not apply an action to rows that the search hides.',
  ],
  properties: { main: [], groups: [] },
  types: [
    'UseCollectionOptions',
    'UseCollectionFiltering',
    'UseCollectionSorting',
    'UseCollectionPagination',
    'UseCollectionResult',
    'UseCollectionTableProps',
    'UseCollectionFilterProps',
    'UseCollectionPaginationProps',
  ],
  functions: ['useCollection'],
  words: {
    group: 'collection',
    example:
      "<I18nProvider messages={{ collection: { clearSearchLabel: 'Show all' } }}>\n  <App />\n</I18nProvider>",
  },
};
