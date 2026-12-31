import type { ComponentDoc } from './types.js';

export const mediaViewerDoc: ComponentDoc = {
  name: 'MediaViewer',
  slug: 'mediaviewer',
  title: 'Media viewer',
  group: '/components/media',
  source: 'composites/mediaviewer',
  summary:
    'Displays pictures or videos one at a time, with a caption, actions and details. `MediaViewerDialog` displays it in a modal dialog with full screen.',
  uses: [
    'Users inspect pictures or videos one after another, with information about each.',
    'A picture from a list or grid opens at a larger size.',
  ],
  alternatives: [
    { need: 'Slides without captions or actions', use: '`Carousel`' },
    { need: 'A single picture', use: '`ZoomablePicture`' },
    {
      need: 'An overview of many pictures',
      use: '`MediaStrip` or `Collection`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The viewer extends `Carousel`, with the same state and labels. `renderCaption`, `renderActions` and `renderDetails` receive the current slide.',
      file: 'basic',
    },
    {
      title: 'Details beside the picture',
      text: 'With `detailsPlacement="end"`, the details are a column over the full height, for longer content.',
      file: 'end',
    },
    {
      title: 'Dialog',
      text: '`MediaViewerDialog` opens the viewer in a modal dialog. `defaultCurrentId` selects the initial slide each time it opens.',
      file: 'dialog',
    },
    {
      title: 'Zoom',
      text: 'Render a `ZoomablePicture` in the slide and pass it `isCurrent`. Its controls are displayed in the frame.',
      file: 'zoom',
    },
  ],
  interactions: [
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
    {
      title: 'Dialog controls',
      rows: [
        {
          input: 'Full screen toggle',
          result: 'Expands the dialog to the window, or restores its size.',
        },
        {
          input: '`Escape`, the close button or a click outside',
          result:
            'Closes the dialog, unless `isPending` or `isDismissDisabled` is set. Focus returns to the element that opened it.',
        },
      ],
    },
  ],
  accessibility: [
    'A name is required: `aria-label` or `aria-labelledby` on `MediaViewer`, and `title` on `MediaViewerDialog`.',
    'The details area is focusable, so that it can be scrolled with the keyboard.',
    'Provide alternative text for each picture in `renderSlide`. The caption does not replace it.',
    'An action must not open another dialog on top of `MediaViewerDialog`.',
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
        title: 'Caption and details',
        isOpen: true,
        names: [
          'renderCaption',
          'renderActions',
          'renderDetails',
          'detailsPlacement',
        ],
      },
      {
        title: 'Slides and indicator',
        names: ['slideLabel', 'indicator', 'shape'],
      },
      {
        title: 'Behavior',
        names: ['allowsDragging', 'isPending', 'pendingText'],
      },
      { title: 'Layout and role', names: ['role', 'layer', 'className'] },
    ],
  },
  parts: [
    {
      name: 'MediaViewerDialog',
      summary:
        'Displays the viewer in a modal dialog. Pass `items` to let the dialog manage the position, or `state` to manage it in the application.',
      properties: {
        main: [
          'title',
          'closeLabel',
          'fullScreenLabel',
          'renderSlide',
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
            title: 'Slides and state',
            isOpen: true,
            names: ['items', 'defaultCurrentId', 'state'],
          },
          {
            title: 'Dialog',
            isOpen: true,
            names: ['isOpen', 'onOpenChange', 'isDismissDisabled', 'className'],
          },
          {
            title: 'Caption and details',
            names: [
              'renderCaption',
              'renderActions',
              'renderDetails',
              'detailsPlacement',
            ],
          },
          {
            title: 'Slides and indicator',
            names: ['slideLabel', 'indicator', 'shape'],
          },
          {
            title: 'Behavior',
            names: ['allowsDragging', 'isPending', 'pendingText'],
          },
        ],
      },
    },
  ],
  types: [
    'CarouselItem',
    'CarouselState',
    'CarouselShape',
    'CarouselSlideState',
    'CarouselIndicator',
  ],
  functions: ['useCarouselState'],
};
