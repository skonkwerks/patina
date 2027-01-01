import type { ComponentDoc } from './types.js';

export const useCarouselStateDoc: ComponentDoc = {
  name: 'useCarouselState',
  slug: 'usecarouselstate',
  title: 'useCarouselState',
  group: '/components/hooks',
  source: 'composites/carousel',
  summary:
    'A hook that manages the current slide of a `Carousel` or `MediaViewer`.',
  uses: [
    'A `Carousel` or `MediaViewer` is rendered, which requires this state.',
    'Other elements of the page read or change the current slide.',
  ],
  alternatives: [
    {
      need: 'A dialog that manages the slide itself',
      use: '`MediaViewerDialog`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass the returned value to the `state` property. `current` is the displayed slide, and `turnTo` changes it.',
      file: 'basic',
    },
    {
      title: 'Adding a slide',
      text: 'The slide is tracked by its `id`, so it stays displayed when the set changes. `turnTo` accepts the `id` of a slide added in the same event handler.',
      file: 'added',
    },
    {
      title: 'Arrow keys in a custom component',
      text: '`useCarouselKeyboard` returns an object with an `onKeyDown` handler. Set the `isPending` option to ignore the keys during a pending operation. `Carousel` and `MediaViewer` already include it.',
      file: 'keyboard',
    },
  ],
  interactions: [],
  accessibility: [
    'An element that uses `useCarouselKeyboard` requires a role, an accessible name and focus, or must contain a focusable element.',
    'The arrow keys are reversed in right-to-left locales.',
  ],
  properties: { main: [], groups: [] },
  types: [
    'CarouselItem',
    'CarouselState',
    'CarouselStateOptions',
    'CarouselKeyboardOptions',
  ],
  functions: ['useCarouselState', 'useCarouselKeyboard'],
};
