import type { ComponentDoc } from './types.js';

export const disclosureDoc: ComponentDoc = {
  name: 'Disclosure',
  slug: 'disclosure',
  title: 'Disclosure',
  group: '/components/navigation',
  source: 'aria/disclosure',
  summary: 'A section that can be expanded and collapsed.',
  uses: ['Secondary information is hidden until users need it.'],
  alternatives: [
    { need: 'Views of which one is always visible', use: '`Tabs`' },
    { need: 'Nested navigation', use: '`NavigationTree`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`defaultExpanded` displays the content initially.',
      file: 'basic',
    },
    {
      title: 'Group',
      text: 'In a `DisclosureGroup`, expanding a section collapses the others.',
      file: 'group',
    },
  ],
  interactions: [],
  accessibility: [
    'The header is a heading. Set `level` according to the structure of the page.',
  ],
  properties: { main: ['children'], groups: [] },
  inherited:
    "Other properties, such as `isExpanded`, `defaultExpanded` and `onExpandedChange`, are passed to React Aria's [Disclosure](https://react-aria.adobe.com/Disclosure), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'DisclosureHeader',
      summary: 'The heading that expands the section.',
      properties: { main: ['children', 'level'], groups: [] },
    },
    {
      name: 'DisclosurePanel',
      summary: 'The content.',
      properties: { main: ['children'], groups: [] },
    },
    {
      name: 'DisclosureGroup',
      summary: 'Combines several disclosures.',
      properties: { main: ['children', 'className'], groups: [] },
    },
  ],
};
