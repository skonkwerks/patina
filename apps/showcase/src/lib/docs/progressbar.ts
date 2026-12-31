import type { ComponentDoc } from './types.js';

export const progressBarDoc: ComponentDoc = {
  name: 'ProgressBar',
  slug: 'progressbar',
  title: 'Progress bar',
  group: '/components/status',
  source: 'aria/progressbar',
  summary: 'A bar that represents the progress of an operation.',
  uses: ['The progress of an operation, such as an upload, is known.'],
  alternatives: [
    { need: 'An unknown duration', use: '`Spinner` or `PendingStatus`' },
    { need: 'A quantity that is not progress', use: '`Meter`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`isIndeterminate` displays an animation when the progress is not known.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required, because the bar has no visible label.',
  ],
  properties: { main: ['aria-label'], groups: [] },
  inherited:
    "Other properties, such as `value`, `minValue`, `maxValue` and `isIndeterminate`, are passed to React Aria's [ProgressBar](https://react-aria.adobe.com/ProgressBar), which also documents the keyboard interaction.",
};
