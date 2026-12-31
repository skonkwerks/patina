import type { ComponentDoc } from './types.js';

export const navigationTreeDoc: ComponentDoc = {
  name: 'NavigationTree',
  slug: 'navigationtree',
  title: 'Navigation tree',
  group: '/components/navigation',
  source: 'aria/navigationtree',
  summary:
    'A tree of links to the pages of an application, grouped in sections.',
  uses: [
    'Pages are navigated outside the sidebar of an application, such as the chapters of a manual.',
  ],
  alternatives: [
    {
      need: 'The main navigation of an application',
      use: '`Sidebar`, which includes this component',
    },
    { need: 'The position in a hierarchy', use: '`Breadcrumbs`' },
    { need: 'Views of one page', use: '`Tabs`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`selectedRoute` is the path of the current page.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result: 'Moves focus to the current link, then out of the tree.',
        },
        {
          input: '`Arrow Up` or `Arrow Down`',
          result: 'Moves focus between links.',
        },
        {
          input: '`Home` or `End`',
          result: 'Moves focus to the first or last link.',
        },
        {
          input: 'Letters',
          result:
            'Move focus to the next link that starts with the typed text.',
        },
        { input: '`Enter`', result: 'Follows the link.' },
      ],
    },
  ],
  accessibility: [
    'Place the tree in a `<nav>` element. Both require an accessible name.',
    'The current page is identified by `aria-current="page"`, and a parent section by `aria-current="location"`.',
    'Mark icons with `aria-hidden`.',
  ],
  properties: { main: ['className', 'ref'], groups: [] },
  inherited:
    "`selectedRoute`, `aria-label` and other properties are passed to React Aria's [NavigationTree](https://react-aria.adobe.com/NavigationTree). `NavigationTreeLink` accepts the properties of its item, such as `href` and `textValue`.",
  parts: [
    {
      name: 'NavigationTreeSection',
      summary: 'Groups links.',
      properties: { main: ['id', 'children'], groups: [] },
    },
    {
      name: 'NavigationTreeHeader',
      summary: 'Names a section.',
      properties: { main: ['children', 'isHidden'], groups: [] },
    },
    {
      name: 'NavigationTreeLink',
      summary: 'Links to a page.',
      properties: {
        main: ['children', 'isCurrentSection', 'tooltip'],
        groups: [],
      },
    },
  ],
};
