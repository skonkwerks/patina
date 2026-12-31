import type { ComponentDoc } from './types.js';

export const zoomablePictureDoc: ComponentDoc = {
  name: 'ZoomablePicture',
  slug: 'zoomablepicture',
  title: 'Zoomable picture',
  group: '/components/media',
  source: 'composites/zoomablepicture',
  summary:
    'Displays a picture that can be zoomed and panned. `ZoomablePictureGroup` displays shared controls for pictures that are compared side by side.',
  uses: [
    'Details of a picture matter at a larger scale than fits the page.',
    'Two or more pictures are compared at the same scale and position.',
  ],
  alternatives: [
    { need: 'A picture without zoom', use: 'An `img` element' },
    {
      need: 'Several pictures viewed one after another',
      use: '`MediaViewer`, with a `ZoomablePicture` in each slide',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`width` and `height` are the size of the full picture in pixels. The picture fills its container, which must have a height.',
      file: 'basic',
    },
    {
      title: 'Loading the full size on demand',
      text: '`onFullSizeWanted` is called when the picture is first displayed beyond the resolution of `src`, such as when it is zoomed in. The preview remains visible until `fullSizeSrc` has loaded.',
      file: 'fullsize',
    },
    {
      title: 'Annotations',
      text: '`children` are drawn over the picture and follow its zoom and position.',
      file: 'annotations',
    },
    {
      title: 'Additional controls',
      text: '`actions` are displayed after the zoom controls, separated by a line.',
      file: 'actions',
    },
    {
      title: 'Side by side',
      text: 'Pass the same `view` and `onViewChange` to each picture. With a `viewKey`, a picture can be aligned independently by dragging it while `Shift` is held.',
      file: 'compare',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Pinch, or wheel with `Control` or `Command`',
          result: 'Zooms at the position of the pointer.',
        },
        { input: 'Drag, when zoomed in', result: 'Pans the picture.' },
        {
          input: '`Shift` and drag, with a `viewKey`',
          result: 'Moves only this picture.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        { input: '`+` or `-`', result: 'Zooms in or out.' },
        { input: '`0`', result: 'Fits the picture to its container.' },
        { input: '`1`', result: 'Displays the actual size.' },
        {
          input: 'Arrow keys, when zoomed in',
          result: 'Pan the picture by a tenth of its container.',
        },
        {
          input: '`Shift` and arrow keys, with a `viewKey`',
          result: 'Move only this picture.',
        },
      ],
    },
  ],
  accessibility: [
    '`alt` is required.',
    'The picture is focusable while it is zoomed in, so that it can be panned with the keyboard.',
    'Every gesture has an equivalent control or key. For moving one picture independently on a touch screen, provide a toggle that sets `isMovedAlone`.',
    'Each control has a tooltip, and explains why it is disabled.',
    'Hide decorative annotations from assistive technology with `aria-hidden`.',
  ],
  properties: {
    main: ['src', 'alt', 'width', 'height'],
    groups: [
      {
        title: 'Full size and errors',
        isOpen: true,
        names: [
          'fullSizeSrc',
          'onFullSizeWanted',
          'onError',
          'onFullSizeError',
        ],
      },
      { title: 'Content', isOpen: true, names: ['children', 'actions'] },
      {
        title: 'View',
        isOpen: true,
        names: ['view', 'onViewChange', 'viewKey', 'isMovedAlone', 'isCurrent'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  parts: [
    {
      name: 'ZoomablePictureGroup',
      summary:
        'Displays one set of zoom controls for pictures that share a view.',
      properties: {
        main: ['children'],
        groups: [{ title: 'Layout', isOpen: true, names: ['className'] }],
      },
    },
  ],
  words: {
    group: 'zoomablePicture',
    example:
      "<I18nProvider messages={{ zoomablePicture: { fitLabel: 'Fit to window' } }}>\n  <App />\n</I18nProvider>",
  },
};
