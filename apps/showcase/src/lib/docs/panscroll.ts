import type { ComponentDoc } from './types.js';

export const panScrollDoc: ComponentDoc = {
  name: 'PanScroll',
  slug: 'panscroll',
  title: 'Pan scroll',
  group: '/components/media',
  source: 'panscroll',
  summary:
    'Scrolls an element horizontally when the user drags it with a mouse.',
  uses: ['A horizontal `MediaStrip` or timeline is wider than the page.'],
  alternatives: [
    { need: 'One picture at a time', use: '`Carousel`' },
    { need: 'Panning in two directions', use: '`ZoomablePicture`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass the same ref to `MediaStrip` and to `target`.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Drag with the mouse',
          result: 'Scrolls the content. It continues to move when released.',
        },
        { input: 'Click or wheel', result: 'Stops the movement.' },
      ],
    },
  ],
  accessibility: [
    'Keyboard, touch and trackpad scrolling are not affected.',
    'With reduced motion, the content stops when released.',
  ],
  properties: { main: ['target', 'children', 'className'], groups: [] },
};
