import type { ComponentDoc } from './types.js';

export const heroDoc: ComponentDoc = {
  name: 'Hero',
  slug: 'hero',
  title: 'Hero',
  group: '/components/navigation',
  source: 'hero',
  summary:
    'The introduction at the top of a landing page, with a heading, a description and links.',
  uses: ['A landing page introduces a product or section.'],
  alternatives: [
    { need: 'The heading of an application page', use: '`Page`' },
    { need: 'The heading of a section', use: '`Header`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Use `level={1}` when the hero contains the heading of the page.',
      file: 'basic',
    },
    {
      title: 'Decorative image',
      text: '`backdrop` is displayed beside the text on wide screens.',
      file: 'backdrop',
    },
  ],
  interactions: [],
  accessibility: [
    'The hero is a region named by its heading.',
    '`backdrop` is hidden from assistive technology. Do not place information in it.',
  ],
  properties: {
    main: ['title', 'description', 'actions'],
    groups: [
      {
        title: 'Content',
        isOpen: true,
        names: ['backdrop', 'children', 'level'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
};
