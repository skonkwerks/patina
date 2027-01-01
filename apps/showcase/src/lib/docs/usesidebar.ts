import type { ComponentDoc } from './types.js';

export const useSidebarDoc: ComponentDoc = {
  name: 'useSidebar',
  slug: 'usesidebar',
  title: 'useSidebar',
  group: '/components/hooks',
  source: 'composites/sidebar',
  summary: 'A hook that returns the state of the surrounding `Sidebar`.',
  uses: [
    'Custom content in the header or footer of a `Sidebar` adapts when the sidebar is collapsed.',
  ],
  alternatives: [
    {
      need: 'The collapsed state outside the sidebar',
      use: 'The value the application passes to `Sidebar`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The status is hidden visually when the sidebar is collapsed, and remains available to screen readers.',
      file: 'basic',
      frame: { height: 420 },
    },
  ],
  interactions: [],
  accessibility: [
    'Keep the accessible name of content that is reduced to an icon.',
  ],
  properties: { main: [], groups: [] },
  types: ['SidebarState'],
  functions: ['useSidebar'],
};
