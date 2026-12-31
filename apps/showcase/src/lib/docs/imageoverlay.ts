import type { ComponentDoc } from './types.js';

export const imageOverlayDoc: ComponentDoc = {
  name: 'ImageOverlay',
  slug: 'imageoverlay',
  title: 'Image overlay',
  group: '/components/media',
  source: 'imageoverlay',
  summary: 'An icon displayed over a picture.',
  uses: ['A picture represents an item of a specific type, such as a video.'],
  alternatives: [
    { need: 'An icon next to text', use: '`IconMark`' },
    { need: 'A button over a picture', use: '`IconButton`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Position the overlay with `className` in an element with `relative`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Set `aria-label` unless the meaning is available as text.'],
  properties: { main: ['children', 'aria-label', 'className'], groups: [] },
};
