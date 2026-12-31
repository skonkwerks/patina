import type { ComponentDoc } from './types.js';

export const tabsDoc: ComponentDoc = {
  name: 'Tabs',
  slug: 'tabs',
  title: 'Tabs',
  group: '/components/navigation',
  source: 'aria/tabs',
  summary: 'Several views of which one is displayed at a time.',
  uses: [
    'Content is divided into views that are not compared with each other.',
  ],
  alternatives: [
    { need: 'Pages with their own address', use: 'Links in the navigation' },
    { need: 'Options that change a single view', use: '`ToggleGroup`' },
    { need: 'Sections that can be visible together', use: '`DisclosureGroup`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Each `Tab` displays the `TabPanel` with the same `id`.',
      file: 'basic',
    },
    {
      title: 'Icons and indicators',
      text: '`tooltip` names a tab that displays only an icon. `end` displays an indicator.',
      file: 'icons',
    },
  ],
  interactions: [],
  accessibility: ['Set `aria-label` on the `TabList`.'],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `selectedKey`, `onSelectionChange` and `orientation`, are passed to React Aria's [Tabs](https://react-aria.adobe.com/Tabs), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'TabList',
      summary: 'Contains the tabs.',
      properties: { main: ['size', 'className'], groups: [] },
    },
    {
      name: 'Tab',
      summary: 'Displays a panel.',
      properties: { main: ['tooltip', 'end', 'className'], groups: [] },
    },
    {
      name: 'TabPanel',
      summary: 'The view of a tab.',
      properties: { main: ['className'], groups: [] },
    },
  ],
  types: ['TabEnd'],
};
