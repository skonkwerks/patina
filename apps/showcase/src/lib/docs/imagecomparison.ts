import type { ComponentDoc } from './types.js';

export const imageComparisonDoc: ComponentDoc = {
  name: 'ImageComparison',
  slug: 'imagecomparison',
  title: 'Image comparison',
  group: '/components/media',
  source: 'composites/imagecomparison',
  summary:
    'Two pictures of one subject on top of each other, with a divider that displays more of one and less of the other. Also called a before and after slider.',
  uses: [
    'Users compare two versions of a picture at the same place, such as an edit, a restoration or a render.',
    'Both pictures have the same framing and proportions.',
  ],
  alternatives: [
    {
      need: 'Pictures with different framing, or details that users zoom in on',
      use: '`ZoomablePictureGroup`',
    },
    { need: 'A series of pictures', use: '`Carousel`' },
    { need: 'Areas that users resize', use: '`SplitPanes`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Pass an image element with `alt` as `before` and as `after`.',
      file: 'basic',
    },
    {
      title: 'Labels',
      text: 'Use `beforeText` and `afterText` to name the pictures. Set an empty string for no label.',
      file: 'labels',
    },
    {
      title: 'Vertical',
      text: 'Set `orientation` to `vertical` to divide the pictures from top to bottom. `defaultPosition` sets the initial share of `before`.',
      file: 'vertical',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        { input: 'Drag the divider', result: 'Moves the divider.' },
        {
          input: 'Click a picture',
          result:
            'Moves the divider to that place. On a device whose main input is touch, only the divider responds, so that a swipe over the pictures scrolls the page.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        { input: 'Arrow keys', result: 'Move the divider by 1%.' },
        { input: 'Page Up, Page Down', result: 'Move the divider by 10%.' },
        {
          input: 'Home, End',
          result:
            'Move the divider to the start or the end. When `orientation` is `vertical`, Home is the bottom and End is the top.',
        },
      ],
    },
  ],
  accessibility: [
    'The divider is a slider, named by `aria-label`. Its value is its position as a percentage: from the start edge, or from the bottom edge when `orientation` is `vertical`.',
    'Both pictures are available to assistive technology at every position. Describe the difference between them in their `alt` texts.',
  ],
  properties: {
    main: ['before', 'after', 'aria-label'],
    groups: [
      { title: 'Content', isOpen: true, names: ['beforeText', 'afterText'] },
      {
        title: 'Position',
        isOpen: true,
        names: ['position', 'defaultPosition', 'orientation'],
      },
      {
        title: 'Events',
        isOpen: true,
        names: ['onPositionChange', 'onPositionChangeEnd'],
      },
      { title: 'State', names: ['isDisabled'] },
      { title: 'Appearance', names: ['className'] },
    ],
  },
  words: {
    group: 'imageComparison',
    example:
      "<I18nProvider messages={{ imageComparison: { beforeText: 'Vorher', afterText: 'Nachher' } }}>\n  <App />\n</I18nProvider>",
  },
};
