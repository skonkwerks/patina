import type { ComponentDoc } from './types.js';

export const starRatingDoc: ComponentDoc = {
  name: 'StarRating',
  slug: 'starrating',
  title: 'Star rating',
  group: '/components/choices',
  source: 'aria/starrating',
  summary: 'A rating from one to five stars.',
  uses: ['Users rate an item, or view its rating.'],
  alternatives: [
    { need: 'A value in a range', use: '`Slider`' },
    { need: 'A single flag, such as a favorite', use: '`IconToggle`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`valueText` describes the rating for assistive technology.',
      file: 'basic',
    },
    {
      title: 'Read-only',
      text: 'With `isReadOnly`, the rating is an image. Use `size="sm"` in small spaces.',
      file: 'readonly',
    },
    {
      title: 'Disabled with a reason',
      text: '`disabledReason` explains why the rating cannot be changed.',
      file: 'disabled',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Press a star',
          result: 'Sets the rating. Pressing the current rating clears it.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        { input: 'Arrow keys', result: 'Change the rating by one star.' },
        { input: '`0` to `5`', result: 'Sets the rating. `0` clears it.' },
        {
          input: '`Home` or `End`',
          result: 'Clears the rating, or sets five stars.',
        },
      ],
    },
  ],
  accessibility: [
    'The control is a slider with a single tab stop. `aria-label` is required.',
    '`valueText` must describe every rating, including `0`.',
    'With `isReadOnly`, `valueText` is the text alternative of the image.',
  ],
  properties: {
    main: ['aria-label', 'valueText', 'value', 'defaultValue', 'onChange'],
    groups: [
      {
        title: 'State',
        isOpen: true,
        names: [
          'isReadOnly',
          'isDisabled',
          'disabledReason',
          'isPending',
          'pendingText',
        ],
      },
      { title: 'Appearance', names: ['size', 'className'] },
    ],
  },
};
