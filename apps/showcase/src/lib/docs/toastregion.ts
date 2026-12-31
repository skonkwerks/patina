import type { ComponentDoc } from './types.js';

export const toastRegionDoc: ComponentDoc = {
  name: 'ToastRegion',
  slug: 'toastregion',
  title: 'Toast region',
  group: '/components/status',
  source: 'aria/toast',
  summary: 'The area that displays toasts, which are short temporary messages.',
  uses: ['A completed action is confirmed without interrupting users.'],
  alternatives: [
    { need: 'An error', use: '`Alert`' },
    { need: 'A required decision', use: '`AlertDialog`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Render `ToastRegion` once in the application, and call `showToast` to display a message. This page already contains one.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Toasts are announced. Users can move focus to the region with `F6`.',
    'Do not place required information in a toast, because it closes automatically.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Based on React Aria's [Toast](https://react-aria.adobe.com/Toast), which also documents the keyboard interaction.",
  functions: ['showToast'],
  types: ['ToastContent', 'ShowToastOptions'],
};
