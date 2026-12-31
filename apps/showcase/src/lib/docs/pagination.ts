import type { ComponentDoc } from './types.js';

export const paginationDoc: ComponentDoc = {
  name: 'Pagination',
  slug: 'pagination',
  title: 'Pagination',
  group: '/components/collections',
  source: 'composites/pagination',
  summary:
    'Navigates between the pages of a collection with previous and next buttons and page numbers.',
  uses: [
    'A table has more rows than fit a page, and the number of pages is known.',
    'Users return to a specific page.',
  ],
  alternatives: [
    {
      need: 'A few rows that fit the page',
      use: '`Table` without pagination',
    },
    { need: 'Pictures viewed one at a time', use: '`Carousel`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The current page is uncontrolled unless `page` is set.',
      file: 'basic',
    },
    {
      title: 'Many pages',
      text: 'The first and last pages remain visible. Omitted pages are replaced by an ellipsis.',
      file: 'many',
    },
    {
      title: 'In a table',
      text: 'Pass the component to the `pagination` slot of `Table`, with the properties from `useCollection`.',
      file: 'table',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        { input: '`Tab`', result: 'Moves focus between the buttons.' },
        {
          input: '`Enter` or `Space`',
          result: 'Displays the page of the focused button.',
        },
      ],
    },
  ],
  accessibility: [
    '`aria-label` is required and names the list of pages.',
    'The current page is identified by `aria-current="page"`.',
    'On the first and last pages, the disabled button stays focusable and explains why it is disabled.',
    'Page numbers are formatted in the current locale.',
  ],
  properties: {
    main: ['pageCount', 'aria-label'],
    groups: [
      {
        title: 'State',
        isOpen: true,
        names: ['page', 'defaultPage', 'onChange'],
      },
      {
        title: 'Labels',
        names: [
          'previousLabel',
          'nextLabel',
          'pageLabel',
          'firstPageReason',
          'lastPageReason',
        ],
      },
    ],
  },
  words: {
    group: 'pagination',
    example:
      "<I18nProvider messages={{ pagination: { nextLabel: 'Next' } }}>\n  <App />\n</I18nProvider>",
  },
};
