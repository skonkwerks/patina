import type { ComponentDoc } from './types.js';

export const cardDoc: ComponentDoc = {
  name: 'Card',
  slug: 'card',
  title: 'Card',
  group: '/components/layout',
  source: 'card',
  summary: 'A bordered container for related content.',
  uses: [
    'Content about one subject is separated from the rest of the page.',
    'A few subjects are displayed next to each other, such as plans or settings.',
  ],
  alternatives: [
    {
      need: 'Items that can be selected or opened',
      use: '`GridList` with `GridListTile`',
    },
    { need: 'Charts and tables that users arrange', use: '`Board`' },
    { need: 'Figures of a dashboard', use: '`Stat` in a `StatGroup`' },
    { need: 'A message', use: '`Alert`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`title`, `description` and the content are optional.',
      file: 'basic',
    },
    {
      title: 'Image, badges and actions',
      text: '`media` extends to the edges of the card. `actions` are at the end of the title row.',
      file: 'media',
    },
    {
      title: 'Footer',
      text: 'The cards of a grid row have the same height, and their footers align.',
      file: 'footer',
    },
  ],
  interactions: [],
  accessibility: [
    'The title is a heading. Set `level` to one more than the level of the heading above the card.',
    'The card has no role. Interactive elements in it are in the tab order.',
  ],
  properties: {
    main: ['title', 'description', 'children', 'actions', 'footer'],
    groups: [
      { title: 'Content', isOpen: true, names: ['media', 'badges', 'level'] },
      { title: 'Appearance', names: ['className'] },
    ],
  },
};
