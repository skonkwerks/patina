import type { ComponentDoc } from './types.js';

export const iconMarkDoc: ComponentDoc = {
  name: 'IconMark',
  slug: 'iconmark',
  title: 'Icon mark',
  group: '/components/media',
  source: 'iconmark',
  summary: 'A small icon with a meaning, displayed inline with text.',
  uses: ['A property of an item is displayed as an icon, such as a favorite.'],
  alternatives: [
    { need: 'A status as text', use: '`Chip`' },
    { need: 'An icon over a picture', use: '`ImageOverlay`' },
    { need: 'An icon that can be pressed', use: '`IconButton`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`aria-label` is the meaning of the icon.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required, and the icon requires `aria-hidden`.',
    'Display the meaning as text when users might not recognize the icon.',
  ],
  properties: { main: ['children', 'aria-label', 'className'], groups: [] },
};
