import type { ComponentDoc } from './types.js';

export const alertDoc: ComponentDoc = {
  name: 'Alert',
  slug: 'alert',
  title: 'Alert',
  group: '/components/status',
  source: 'composites/alert',
  summary:
    'A message in the page, such as an error, a warning or a confirmation.',
  uses: [
    'A message relates to the content of a page or section and remains visible.',
  ],
  alternatives: [
    {
      need: 'A temporary message after an action',
      use: '`showToast` with `ToastRegion`',
    },
    { need: 'Data that could not be loaded', use: '`LoadFailure`' },
    { need: 'A question that requires an answer', use: '`AlertDialog`' },
    { need: 'The status of an item', use: '`Chip`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`tone` determines the color and the icon.',
      file: 'basic',
    },
    {
      title: 'Actions and dismissal',
      text: 'Set `onDismiss` and `closeLabel` to display a close button.',
      file: 'dismiss',
    },
  ],
  interactions: [],
  accessibility: [
    '`error` and `warning` have `role="alert"` and are announced immediately. Other tones have `role="status"`.',
    'The tone is also conveyed by the icon. State the severity in the text as well.',
    'After `onDismiss`, move focus to an element that remains on the page.',
  ],
  properties: {
    main: ['children', 'title', 'tone'],
    groups: [
      {
        title: 'Actions',
        isOpen: true,
        names: ['actions', 'onDismiss', 'closeLabel'],
      },
      { title: 'Appearance', names: ['icon', 'className'] },
    ],
  },
};
