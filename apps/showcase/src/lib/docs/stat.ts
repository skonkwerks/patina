import type { ComponentDoc } from './types.js';

export const statDoc: ComponentDoc = {
  name: 'Stat',
  slug: 'stat',
  title: 'Stat',
  group: '/components/dashboard',
  source: 'stat',
  summary:
    'Displays a label with its value and an optional description. `StatGroup` arranges several as a grid or a list.',
  uses: [
    'A single number is the information, such as a total, a rate or a duration.',
    'Several independent figures are displayed together at the top of a page or in a card.',
  ],
  alternatives: [
    { need: 'A value within a known range', use: '`Gauge` or `Meter`' },
    { need: 'A trend', use: '`Sparkline` below the stat, or `CartesianChart`' },
    { need: 'Items per stage of a process', use: '`Pipeline`' },
    { need: 'Attributes of an object', use: '`PropertyList`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Use `StatGroup` for more than one stat. A number is formatted in the current locale.',
      file: 'basic',
    },
    {
      title: 'Formatted values',
      text: 'Pass a string for a currency, a percentage or a duration. Use compact notation for large numbers in narrow layouts, because values are not scaled down.',
      file: 'format',
    },
    {
      title: 'Zero and missing values',
      text: 'A value of `0` is muted. `null` is displayed as a dash and announced as `emptyText`. Set `isMuted` for a zero that is passed as a formatted string.',
      file: 'empty',
    },
    {
      title: 'List',
      text: '`layout="list"` renders a row for each stat, such as next to a primary figure.',
      file: 'list',
    },
    {
      title: 'Sizes',
      text: '`size` is relative to the layout: `md` is a large figure in a grid and body text in a list.',
      file: 'sizes',
    },
  ],
  interactions: [],
  accessibility: [
    '`StatGroup` renders a `dl` element, and each stat a `dt` and `dd`, so that assistive technology associates each label with its value.',
    'A `Stat` outside a group renders its own `dl`. Use `StatGroup` for several stats, so that they are announced as one list.',
    'The dash for a missing value is hidden from assistive technology, which announces `emptyText` instead.',
  ],
  properties: {
    main: ['label', 'value'],
    groups: [
      { title: 'Content', isOpen: true, names: ['description', 'emptyText'] },
      { title: 'Appearance', isOpen: true, names: ['size', 'isMuted'] },
    ],
  },
  parts: [
    {
      name: 'StatGroup',
      summary: 'Arranges `Stat` components and provides their surface colors.',
      properties: {
        main: ['children'],
        groups: [
          {
            title: 'Layout',
            isOpen: true,
            names: ['layout', 'layer', 'className'],
          },
        ],
      },
    },
  ],
  words: {
    group: 'stat',
    example:
      "<I18nProvider messages={{ stat: { emptyText: 'Not available' } }}>\n  <App />\n</I18nProvider>",
  },
};
