import type { ComponentDoc } from './types.js';

export const useCollectionDoc: ComponentDoc = {
  name: 'useCollection',
  slug: 'usecollection',
  title: 'useCollection',
  group: '/components/hooks',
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
      use: '`Table` with `TextFilter` or `PropertyFilter`, controlled by the application',
    },
    {
      need: 'A short list without search or sorting',
      use: '`Table` or `GridList`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass the rows and an `emptyState`. The page is kept when the rows change. Set a `key` on the component to start again with other data. Spread `tableProps`, `filterProps` and `paginationProps` on the corresponding components.',
      file: 'basic',
    },
    {
      title: 'Initial sort and custom comparison',
      text: 'Columns sort by the field with the same `id`. `compare` replaces this comparison, such as to sort the total by quantity and price.',
      file: 'sorting',
    },
    {
      title: 'Searched fields and no matches',
      text: '`fields` limits the search. `noMatchState` replaces the message for a search without matches. Its function receives `clearSearch` for a button.',
      file: 'filtering',
    },
    {
      title: 'Filters on properties',
      text: '`propertyFiltering` takes the properties of the rows and returns `propertyFilterProps` for `PropertyFilter`. A search and a property filter apply together.',
      file: 'properties',
    },
    {
      title: 'Nested rows',
      text: '`nesting` returns the rows under each row, for a `Table` with `treeColumn`. Render `nodes`, which have each row with the rows under it. Each level is sorted by itself. A row is displayed when it or a row under it matches. A search expands the rows that contain matches; when it is cleared, the rows that the user had expanded are restored. Rows that are not loaded are not searched. Only the top-level rows count towards the page size.',
      file: 'nested',
    },
  ],
  interactions: [],
  accessibility: [
    '`TextFilter` and `PropertyFilter` announce the number of matches after the user stops typing.',
    'The button in the empty state moves focus to the page heading, because it is removed when rows are displayed again. So does the `clearSearch` passed to `noMatchState`. The returned `clearSearch` does not move focus.',
    'When rows can be selected, do not apply an action to rows that the search hides.',
  ],
  properties: { main: [], groups: [] },
  types: [
    'UseCollectionOptions',
    'UseCollectionFiltering',
    'UseCollectionPropertyFiltering',
    'UseCollectionNoMatchActions',
    'UseCollectionSorting',
    'UseCollectionPagination',
    'UseCollectionNesting',
    'UseCollectionResult',
    'UseCollectionNode',
    'UseCollectionTableProps',
    'UseCollectionFilterProps',
    'UseCollectionPropertyFilterProps',
    'UseCollectionPaginationProps',
  ],
  functions: ['useCollection'],
  words: {
    group: 'collection',
    example:
      "<I18nProvider messages={{ collection: { clearSearchLabel: 'Show all' } }}>\n  <App />\n</I18nProvider>",
  },
};
