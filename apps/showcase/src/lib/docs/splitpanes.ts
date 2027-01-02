import type { ComponentDoc } from './types.js';

export const splitPanesDoc: ComponentDoc = {
  name: 'SplitPanes',
  slug: 'splitpanes',
  title: 'Split panes',
  group: '/components/layout',
  source: 'composites/splitpanes',
  summary:
    'Areas side by side or one above the other, with dividers that users move to resize them.',
  uses: [
    'Users view two or more areas at the same time, and the best size of each depends on the task.',
    'A list or a tree is next to the content of its selected item.',
  ],
  alternatives: [
    {
      need: 'Details or a form at the edge of the application',
      use: 'The side panel of `AppShell`',
    },
    { need: 'Charts and tables that users arrange', use: '`Board`' },
    { need: 'Table columns that users resize', use: '`Table`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The component fills its container. A pane without `defaultSize` takes the remaining room.',
      file: 'basic',
    },
    {
      title: 'Collapsible',
      text: 'Set `isCollapsible` for a pane that users can hide with its divider. Use `isCollapsed` and `onCollapsedChange` to also hide it with another control.',
      file: 'collapsible',
    },
    {
      title: 'Vertical and nested',
      text: 'Set `orientation` to `vertical` for panes one above the other. The container must have a height.',
      file: 'vertical',
    },
    {
      title: 'Storing sizes',
      text: 'Store the sizes from `onResizeEnd`, and pass each one as the `defaultSize` of its pane.',
      file: 'restore',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        { input: 'Drag a divider', result: 'Resizes the panes beside it.' },
        {
          input: 'Drag a divider to less than half the minimum size of a pane',
          result: 'Collapses the pane, if `isCollapsible` is set.',
        },
        {
          input: 'Drag the divider of a collapsed pane',
          result: 'Expands the pane.',
        },
      ],
    },
    {
      title: 'Keyboard, on a divider',
      rows: [
        {
          input: 'Arrow keys',
          result:
            'Move the divider by 10 pixels: Left and Right between horizontal panes, Up and Down between vertical ones. A collapsed pane expands when the divider moves away from its edge.',
        },
        {
          input: 'Home, End',
          result: 'Move the divider as far as the sizes of the panes allow.',
        },
        {
          input: 'Enter',
          result:
            'Collapses or expands the pane before the divider, or the one after it if only that one is collapsible.',
        },
      ],
    },
  ],
  accessibility: [
    'Each pane is a group named by its `aria-label`.',
    'Each divider is a focusable separator, named by the pane before it. Its value is the share of that pane, as a percentage of the two panes beside the divider.',
    'The content of a collapsed pane is hidden from assistive technology and is not in the tab order. It keeps its state.',
    'Stacked panes have no dividers, and a collapsed pane is displayed.',
  ],
  properties: {
    main: ['children', 'orientation', 'stackBelow'],
    groups: [
      { title: 'Events', isOpen: true, names: ['onResize', 'onResizeEnd'] },
      { title: 'Appearance', names: ['className'] },
    ],
  },
  parts: [
    {
      name: 'SplitPane',
      summary: 'One of the areas.',
      properties: {
        main: ['id', 'aria-label', 'children'],
        groups: [
          {
            title: 'Size',
            isOpen: true,
            names: ['defaultSize', 'minSize', 'maxSize'],
          },
          {
            title: 'Collapsing',
            isOpen: true,
            names: [
              'isCollapsible',
              'isCollapsed',
              'defaultCollapsed',
              'onCollapsedChange',
            ],
          },
          { title: 'Appearance', names: ['className'] },
        ],
      },
    },
  ],
  types: ['SplitPaneSize'],
};
