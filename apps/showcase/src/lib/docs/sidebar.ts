import type { ComponentDoc } from './types.js';

export const sidebarDoc: ComponentDoc = {
  name: 'Sidebar',
  slug: 'sidebar',
  title: 'Sidebar',
  group: '/components/navigation',
  source: 'composites/sidebar',
  summary:
    'The main navigation of an application, which can be collapsed to icons.',
  uses: [
    'An application has more than a few pages, and the navigation is always visible.',
  ],
  alternatives: [
    { need: 'Navigation inside a page', use: '`NavigationTree`' },
    { need: 'Views of one page', use: '`Tabs`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The application stores `isCollapsed` and passes the current path as `selectedRoute`.',
      file: 'basic',
      frame: { height: 420 },
    },
    {
      title: 'Footer',
      text: '`footer` contains controls of the application. Custom content reads `isCollapsed` from `useSidebar`.',
      file: 'footer',
      frame: { height: 420 },
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result: 'Moves focus to the items, then to the footer.',
        },
        {
          input: '`Arrow Up` or `Arrow Down`',
          result: 'Moves focus between items.',
        },
        {
          input: 'Letters',
          result:
            'Move focus to the next item that starts with the typed text.',
        },
        { input: '`Enter`', result: 'Follows the link.' },
      ],
    },
  ],
  accessibility: [
    '`aria-label` names the navigation landmark.',
    'The current page is identified by `aria-current="page"`, and a parent section by `aria-current="location"`.',
    'While the sidebar is collapsed, labels remain available to assistive technology and are displayed in tooltips on hover and focus.',
    'Set `aria-hidden` on icons.',
  ],
  properties: {
    main: [
      'aria-label',
      'selectedRoute',
      'children',
      'isCollapsed',
      'onCollapsedChange',
      'collapseLabel',
      'expandLabel',
    ],
    groups: [{ title: 'Content', isOpen: true, names: ['header', 'footer'] }],
  },
  parts: [
    {
      name: 'SidebarHeader',
      summary: 'Displays the brand.',
      properties: { main: ['brand', 'mark'], groups: [] },
    },
    {
      name: 'SidebarGroup',
      summary: 'Groups items.',
      properties: { main: ['id', 'title', 'children'], groups: [] },
    },
    {
      name: 'SidebarItem',
      summary: 'Links to a page.',
      properties: {
        main: ['href', 'icon', 'label'],
        groups: [
          {
            title: 'Status',
            isOpen: true,
            names: [
              'count',
              'alert',
              'isPending',
              'pendingText',
              'isCurrentSection',
            ],
          },
          { title: 'Phone layout', names: ['isTab', 'tabLabel'] },
        ],
      },
    },
  ],
  functions: ['useSidebar'],
  types: ['SidebarState', 'SidebarItemAlert'],
};
