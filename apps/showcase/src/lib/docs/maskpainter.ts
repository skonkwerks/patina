import type { ComponentDoc } from './types.js';

export const maskPainterDoc: ComponentDoc = {
  name: 'MaskPainter',
  slug: 'maskpainter',
  title: 'Mask painter',
  group: '/components/media',
  source: 'composites/maskpainter',
  summary:
    'Displays a picture on which the user paints an area with a brush, and creates a mask: an image of that area with the dimensions of the picture. `MaskPainterDialog` displays it in a modal dialog.',
  uses: [
    'An operation applies to a part of a picture: an edit, a blur, a cut-out or a selective filter.',
    'Users label regions of a picture, such as for a data set.',
  ],
  alternatives: [
    { need: 'To inspect a picture', use: '`ZoomablePicture`' },
    {
      need: 'To display regions that are already known',
      use: '`ZoomablePicture` with annotations as `children`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onChange` receives the mask when the picture has loaded and after each change. Call `toBlob` when the image is needed, such as on submit: it creates a PNG with the natural width and height of the picture.',
      file: 'basic',
    },
    {
      title: 'Dialog',
      text: '`MaskPainterDialog` calls `onDone` with the PNG and closes. Pass the result as `defaultMask` to continue from it the next time the dialog opens.',
      file: 'dialog',
    },
    {
      title: 'Applying the mask',
      text: 'With `maskFormat="white"`, painted pixels are white on black, which image editors and the CSS `mask` property with `mask-mode: luminance` accept. With `maskFormat="transparent"`, painted pixels are transparent in opaque black, for operations that read the alpha channel.',
      file: 'blur',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Press or drag with a mouse, pen or finger',
          result:
            'Paints or erases along the path. A stroke can start outside the picture.',
        },
        {
          input: 'The eraser of a pen',
          result: 'Erases, regardless of the selected tool.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: 'Arrow keys',
          result: 'Move the brush by a quarter of its width.',
        },
        { input: '`Space`', result: 'Paints or erases at the brush.' },
        {
          input: '`Shift` and arrow keys',
          result:
            'Paint or erase along the path, as one stroke until `Shift` is released.',
        },
        {
          input: '`Control` or `Command` and `Z`',
          result: 'Undoes the last stroke or clear.',
        },
      ],
    },
    {
      title: 'Dialog controls',
      rows: [
        {
          input: 'The cancel or close button',
          result:
            'Closes the dialog and discards the changes. `Escape` and a press outside have no effect.',
        },
      ],
    },
  ],
  accessibility: [
    'A name is required for the painting area: `aria-label` or `aria-labelledby` on `MaskPainter`, and `title` on `MaskPainterDialog`. `alt` describes the picture.',
    'The painting area has the role `application`, and its description explains the keys.',
    'The painted percentage of the picture is announced when it changes.',
    'Undo, Clear and the button that completes the dialog explain why they are disabled.',
  ],
  properties: {
    main: ['src', 'alt', 'aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Mask',
        isOpen: true,
        names: ['defaultMask', 'maskFormat', 'onChange'],
      },
      { title: 'Brush', names: ['defaultBrushSize'] },
      { title: 'Errors', names: ['onError', 'onMaskError'] },
      { title: 'Layout', names: ['className'] },
    ],
  },
  parts: [
    {
      name: 'MaskPainterDialog',
      summary:
        'Displays the painter in a modal dialog. The button that completes the mask is disabled while nothing is painted.',
      properties: {
        main: [
          'title',
          'closeLabel',
          'cancelLabel',
          'doneLabel',
          'src',
          'alt',
          'onDone',
        ],
        groups: [
          {
            title: 'Mask',
            isOpen: true,
            names: ['defaultMask', 'maskFormat'],
          },
          {
            title: 'Dialog',
            isOpen: true,
            names: ['isOpen', 'onOpenChange', 'className'],
          },
          { title: 'Brush', names: ['defaultBrushSize'] },
          { title: 'Errors', names: ['onError', 'onMaskError'] },
        ],
      },
    },
  ],
  types: ['PaintedMask', 'MaskFormat'],
  words: {
    group: 'maskPainter',
    example:
      "<I18nProvider messages={{ maskPainter: { paintLabel: 'Select', eraseLabel: 'Deselect' } }}>\n  <App />\n</I18nProvider>",
  },
};
