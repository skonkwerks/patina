import type { ComponentDoc } from './types.js';

export const headerDoc: ComponentDoc = {
  name: 'Header',
  slug: 'header',
  title: 'Header',
  group: '/components/navigation',
  source: 'header',
  summary:
    'The heading of a page or section, with an optional count, description, badges and actions.',
  uses: ['A section needs a heading with actions, a count or a status.'],
  alternatives: [
    {
      need: 'The heading of a page',
      use: '`Page`, which renders this component',
    },
    { need: 'The heading of a landing page', use: '`Hero`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Use `variant="section"` below the heading of the page. Actions are aligned to the end.',
      file: 'basic',
    },
    {
      title: 'Badges and nested levels',
      text: '`level` sets the heading element and does not affect the size.',
      file: 'levels',
    },
  ],
  interactions: [],
  accessibility: [
    'The title is a heading element: `h1` for a page and `h2` for a section, unless `level` is set. Do not skip levels.',
    'The count is part of the heading and its accessible name.',
    '`focusPageHeading` moves focus to the heading of the page, for an action that removes the focused element.',
  ],
  properties: {
    main: ['title', 'variant', 'level'],
    groups: [
      {
        title: 'Content',
        isOpen: true,
        names: ['count', 'description', 'media', 'info', 'badges', 'actions'],
      },
      { title: 'Accessibility', names: ['titleId'] },
    ],
  },
  functions: ['focusPageHeading'],
};
