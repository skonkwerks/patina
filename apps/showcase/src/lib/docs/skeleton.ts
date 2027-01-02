import type { ComponentDoc } from './types.js';

export const skeletonDoc: ComponentDoc = {
  name: 'Skeleton',
  slug: 'skeleton',
  title: 'Skeleton',
  group: '/components/status',
  source: 'skeleton',
  summary: 'A placeholder with the shape of content that is loading.',
  uses: [
    'The layout of the content is known before the data is loaded.',
    'The content would otherwise move the page when it appears.',
  ],
  alternatives: [
    {
      need: 'Loading without a known layout',
      use: '`PendingStatus` or `LoadStatus`',
    },
    { need: 'An operation with known progress', use: '`ProgressBar`' },
    { need: 'Loading in a `Table`', use: 'The pending state of `Table`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Place the placeholders in a `SkeletonGroup` and describe the operation with `pendingText`. `shape` and `lines` determine the placeholder.',
      file: 'basic',
    },
    {
      title: 'Replace with content',
      text: 'Render the group while the data is loading. A `text` skeleton has the height of the surrounding text, so the layout does not change.',
      file: 'loading',
    },
  ],
  interactions: [],
  accessibility: [
    '`SkeletonGroup` is a live region with the text of `pendingText`. Each `Skeleton` is hidden from assistive technology.',
    'The animation stops when the user prefers reduced motion.',
    'Forced colors mode displays an outline.',
  ],
  properties: { main: ['shape', 'lines', 'className'], groups: [] },
  parts: [
    {
      name: 'SkeletonGroup',
      summary:
        'Contains the placeholders and announces that the content is loading.',
      properties: {
        main: ['pendingText', 'children', 'className'],
        groups: [],
      },
    },
  ],
};
