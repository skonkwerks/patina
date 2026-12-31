import type { ComponentDoc } from './types.js';

export const breadcrumbsDoc: ComponentDoc = {
  name: 'Breadcrumbs',
  slug: 'breadcrumbs',
  title: 'Breadcrumbs',
  group: '/components/navigation',
  source: 'aria/breadcrumbs',
  summary: 'The path from the start page to the current page.',
  uses: ['Pages are organized in a hierarchy.'],
  alternatives: [
    { need: 'The main navigation', use: '`Sidebar`' },
    { need: 'The steps of a process', use: '`Stepper`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The last `Breadcrumb` is the current page. Render it without `href`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['The current page is announced as such.'],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `items` and `onAction`, are passed to React Aria's [Breadcrumbs](https://react-aria.adobe.com/Breadcrumbs), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'Breadcrumb',
      summary: 'An element of the path.',
      properties: { main: ['className'], groups: [] },
    },
    {
      name: 'BreadcrumbLink',
      summary: 'The link of an element.',
      properties: { main: ['className'], groups: [] },
    },
  ],
};
