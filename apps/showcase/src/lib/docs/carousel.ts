import type { ComponentDoc } from './types.js';

export const carouselDoc: ComponentDoc = {
  name: 'Carousel',
  slug: 'carousel',
  title: 'Carousel',
  group: '/components/media',
  source: 'composites/carousel',
  summary:
    'Displays one slide of a set at a time, with previous and next buttons, a position and an optional indicator.',
  uses: [
    'Items of equal importance are viewed one after another, such as photos.',
    'The size of a slide matters more than seeing all of them at once.',
  ],
  alternatives: [
    {
      need: 'A caption, actions and details for each item',
      use: '`MediaViewer`',
    },
    { need: 'All items visible at once', use: '`MediaStrip` or `GridList`' },
    { need: 'Steps of a process', use: '`Stepper`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`useCarouselState` manages the current slide. All labels are required, because they depend on the content, such as "Next photo".',
      file: 'basic',
    },
    {
      title: 'Indicator',
      text: '`indicator` displays dots for up to nine slides, or a slider with thumbnails for more. `shape` keeps the frame at a fixed aspect ratio.',
      file: 'indicator',
    },
    {
      title: 'Changing the slide from outside',
      text: 'Use `turnTo` and `current` of the state, such as for a list of thumbnails.',
      file: 'outside',
    },
    {
      title: 'Pending operation',
      text: '`isPending` prevents slide changes while an operation on the current slide is in progress. `pendingText` explains why.',
      file: 'pending',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Click the previous or next button',
          result: 'Changes the slide.',
        },
        {
          input: 'Drag or swipe horizontally',
          result:
            'Changes the slide when released beyond 15% of the frame width, otherwise returns to the current one.',
        },
        {
          input: 'Drag the slider',
          result:
            'Selects a slide. A thumbnail is displayed for the position of the pointer.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Left arrow` or `Right arrow`',
          result:
            'Displays the previous or next slide, while focus is within the component. Reversed in right-to-left locales.',
        },
        {
          input: '`Tab`',
          result:
            'Moves focus between the buttons, the current slide and the indicator.',
        },
      ],
    },
  ],
  accessibility: [
    'The structure follows the WAI-ARIA carousel pattern: a named `region` or `group` that contains a `group` for each slide.',
    '`aria-label` or `aria-labelledby` is required. Do not include the word "carousel" in the name; `aria-roledescription` provides it.',
    'Slides do not advance automatically.',
    'On the first and last slides, the disabled button stays focusable and explains why it is disabled.',
    'Transitions are disabled when reduced motion is requested.',
  ],
  properties: {
    main: [
      'state',
      'renderSlide',
      'aria-label',
      'aria-labelledby',
      'aria-roledescription',
      'slideRoleDescription',
      'positionText',
      'previousLabel',
      'nextLabel',
      'previousDisabledReason',
      'nextDisabledReason',
    ],
    groups: [
      {
        title: 'Slides and indicator',
        isOpen: true,
        names: ['slideLabel', 'indicator', 'shape'],
      },
      {
        title: 'Behavior',
        isOpen: true,
        names: ['allowsDragging', 'isPending', 'pendingText'],
      },
      { title: 'Layout and role', names: ['role', 'className'] },
    ],
  },
  types: [
    'CarouselItem',
    'CarouselState',
    'CarouselShape',
    'CarouselSlideState',
    'CarouselIndicator',
    'CarouselStateOptions',
    'CarouselKeyboardOptions',
  ],
  functions: ['useCarouselState', 'useCarouselKeyboard'],
};
