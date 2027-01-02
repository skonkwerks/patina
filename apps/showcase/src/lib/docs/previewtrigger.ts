import type { ComponentDoc } from './types.js';

export const previewTriggerDoc: ComponentDoc = {
  name: 'PreviewTrigger',
  slug: 'previewtrigger',
  title: 'Preview trigger',
  group: '/components/overlays',
  source: 'aria/previewtrigger',
  summary:
    'Displays a preview of what an element refers to, on hover, keyboard focus or a long press.',
  uses: ['Users decide from a few details whether to open a link.'],
  alternatives: [
    { need: 'A short text without interactive elements', use: '`Tooltip`' },
    {
      need: 'Content that opens when a button is pressed',
      use: '`Popover` in a `DialogTrigger`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Place a `Link` and a `Popover` in the `PreviewTrigger`.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Pointer and touch',
      rows: [
        {
          input: 'Hover',
          result:
            'Opens the preview after the delay. It stays open while the pointer moves into it, and closes when the pointer leaves.',
        },
        { input: 'Long press', result: 'Opens the preview on a touch device.' },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result:
            'Opens the preview of the focused element after the delay. Pressed again, moves focus into the preview.',
        },
        {
          input: '`Escape`',
          result:
            'Closes the preview and returns focus to the element, when the focus is on the element or in the preview.',
        },
      ],
    },
  ],
  accessibility: [
    'Set `aria-label` or `aria-labelledby` on the `Popover`.',
    'The information in the preview must also be available where the link leads.',
  ],
  properties: {
    main: ['children', 'delay', 'closeDelay'],
    groups: [],
  },
  inherited:
    "Other properties, such as `isOpen` and `isDisabled`, are passed to React Aria's [PreviewTrigger](https://react-aria.adobe.com/PreviewTrigger).",
};
