import type { ComponentDoc } from './types.js';

export const inlineSeparatorDoc: ComponentDoc = {
  name: 'InlineSeparator',
  slug: 'inlineseparator',
  title: 'Inline separator',
  group: '/components/navigation',
  source: 'inlineseparator',
  summary: 'A mark between items on one line.',
  uses: ['Values or controls on one line are divided visually.'],
  alternatives: [
    { need: 'A line between groups of content', use: '`Separator`' },
    { need: 'A list of values on one line', use: '`InlineMetadata`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The mark has no spacing of its own. Use `gap` of the row, or `className`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['The mark is hidden from assistive technology.'],
  properties: { main: ['mark', 'layer', 'className'], groups: [] },
};
