import type { ComponentDoc } from './types.js';

export const loadStatusDoc: ComponentDoc = {
  name: 'LoadStatus',
  slug: 'loadstatus',
  title: 'Load status',
  group: '/components/status',
  source: 'composites/loadstatus',
  summary:
    'Displays a progress indicator while data is loading, and an error with a retry button when loading fails.',
  uses: ['The content of a page or section depends on data that is loading.'],
  alternatives: [
    {
      need: 'The items of a table or list',
      use: '`Table` or `GridList`, which display these states themselves',
    },
    { need: 'No items after loading', use: '`EmptyState`' },
    { need: 'The progress of a task', use: '`ProgressBar`' },
  ],
  examples: [
    {
      title: 'Loading',
      text: 'Without `failure`, the progress indicator is displayed.',
      file: 'basic',
    },
    {
      title: 'Failure and retry',
      text: 'Set `failure` while loading fails. Keep it set during a retry, with `isRetrying`.',
      file: 'failure',
    },
  ],
  interactions: [],
  accessibility: [
    'The loading text and the error are announced.',
    'During a retry, the retry button retains focus.',
    'When a retry succeeds, move focus to the heading of the content.',
  ],
  properties: { main: ['failure', 'pendingText'], groups: [] },
  parts: [
    {
      name: 'LoadFailure',
      summary: 'Displays an error with a retry button.',
      properties: {
        main: ['message', 'retryLabel', 'onRetry', 'isRetrying'],
        groups: [],
      },
    },
  ],
};
