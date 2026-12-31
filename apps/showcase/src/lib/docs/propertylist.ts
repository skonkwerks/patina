import type { ComponentDoc } from './types.js';

export const propertyListDoc: ComponentDoc = {
  name: 'PropertyList',
  slug: 'propertylist',
  title: 'Property list',
  group: '/components/collections',
  source: 'propertylist',
  summary: 'Displays the properties of an item as pairs of labels and values.',
  uses: ['The details of one item are displayed on a page or in a side panel.'],
  alternatives: [
    { need: 'The properties of several items', use: '`Table`' },
    { need: 'A few values under a title', use: '`InlineMetadata`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`emptyValue` is displayed for a property without a value.',
      file: 'basic',
    },
    {
      title: 'Stacked layout',
      text: 'Use `layout="stacked"` in narrow containers.',
      file: 'stacked',
    },
  ],
  interactions: [],
  accessibility: [
    'The list is rendered as `dl`, `dt` and `dd` elements, so that each value is associated with its label.',
  ],
  properties: {
    main: ['items', 'emptyValue', 'layout', 'className'],
    groups: [],
  },
};
