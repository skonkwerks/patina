import type { ComponentDoc } from './types.js';

export const separatorDoc: ComponentDoc = {
  name: 'Separator',
  slug: 'separator',
  title: 'Separator',
  group: '/components/navigation',
  source: 'aria/separator',
  summary: 'A line between two groups of content.',
  uses: [
    'Groups of controls or sections are divided visually and for assistive technology.',
  ],
  alternatives: [
    { need: 'A mark between values on one line', use: '`InlineSeparator`' },
    { need: 'A line in a menu', use: '`MenuSeparator`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`orientation="vertical"` displays the line between items of a row.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['It is announced as a separator and cannot be focused.'],
  properties: { main: ['layer', 'className'], groups: [] },
  inherited:
    "Other properties, such as `orientation`, are passed to React Aria's [Separator](https://react-aria.adobe.com/Separator), which also documents the keyboard interaction.",
};
