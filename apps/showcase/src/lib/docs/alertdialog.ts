import type { ComponentDoc } from './types.js';

export const alertDialogDoc: ComponentDoc = {
  name: 'AlertDialog',
  slug: 'alertdialog',
  title: 'Alert dialog',
  group: '/components/overlays',
  source: 'composites/alertdialog',
  summary: 'A modal dialog that asks the user to confirm an action.',
  uses: [
    'An action is destructive or has consequences that the user must confirm.',
  ],
  alternatives: [
    { need: 'A task or form in a modal', use: '`Dialog`' },
    { need: 'A message that requires no answer', use: '`Alert`' },
    { need: 'A confirmation inside an open dialog', use: '`Confirmation`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onAction` receives a `close` function. Call it when the action succeeds.',
      file: 'basic',
    },
    {
      title: 'Pending and failed actions',
      text: 'While `isPending` is `true`, the dialog cannot be dismissed. Display errors with `errorText`.',
      file: 'pending',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result: 'Moves focus between the buttons of the dialog.',
        },
        { input: '`Escape`', result: 'Cancels, unless `isPending` is `true`.' },
      ],
    },
  ],
  accessibility: [
    'The dialog has `role="alertdialog"`, is named by `title` and described by the question.',
    'With `tone="destructive"`, the cancel button is focused initially.',
    'When the dialog closes, focus returns to the element that opened it, or to the page heading with `isOpenerRemoved`.',
  ],
  properties: {
    main: [
      'title',
      'children',
      'actionLabel',
      'cancelLabel',
      'closeLabel',
      'tone',
      'onAction',
    ],
    groups: [
      { title: 'State', isOpen: true, names: ['isPending', 'errorText'] },
    ],
  },
  inherited:
    "To open the dialog without a `DialogTrigger`, use `isOpen`, `defaultOpen` and `onOpenChange`, which are passed to React Aria's [Modal](https://react-aria.adobe.com/Modal).",
  parts: [
    {
      name: 'Confirmation',
      summary: 'Displays the question and buttons inside an existing dialog.',
      properties: {
        main: ['children', 'actionLabel', 'cancelLabel', 'tone', 'onAction'],
        groups: [
          {
            title: 'State',
            isOpen: true,
            names: ['isPending', 'errorText', 'onCancel'],
          },
        ],
      },
    },
  ],
};
