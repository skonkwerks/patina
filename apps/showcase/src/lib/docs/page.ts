import type { ComponentDoc } from './types.js';

export const pageDoc: ComponentDoc = {
  name: 'Page',
  slug: 'page',
  title: 'Page',
  group: '/components/navigation',
  source: 'page',
  summary:
    'The layout of a page in an application shell: breadcrumbs, a header and the content.',
  uses: ['Every page of an application that uses `AppShell`.'],
  alternatives: [
    { need: 'The heading of a section', use: '`Header`' },
    { need: 'A landing page', use: '`Hero`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The header properties, such as `title` and `actions`, are the same as for `Header`.',
      file: 'basic',
      frame: { height: 300 },
    },
    {
      title: 'Welcome layout',
      text: '`layout="welcome"` displays the content in a narrow centered column.',
      file: 'welcome',
      frame: { height: 300 },
    },
  ],
  interactions: [],
  accessibility: [
    'The title is the `h1` of the page. Render one `Page` at a time.',
    '`focusPageHeading` moves focus to the title.',
  ],
  properties: {
    main: ['title', 'breadcrumbs', 'children'],
    groups: [
      {
        title: 'Header',
        isOpen: true,
        names: [
          'count',
          'description',
          'info',
          'badges',
          'actions',
          'media',
          'titleId',
        ],
      },
      { title: 'Layout', isOpen: true, names: ['layout', 'fill', 'notice'] },
    ],
  },
};
