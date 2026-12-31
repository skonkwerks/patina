import type { ComponentDoc } from './types.js';

export const avatarDoc: ComponentDoc = {
  name: 'Avatar',
  slug: 'avatar',
  title: 'Avatar',
  group: '/components/people',
  source: 'avatar',
  summary: 'The picture or initials of a person or organization.',
  uses: [
    'A person or organization is identified in a list, comment or header.',
  ],
  alternatives: [
    { need: 'A picture of a product or file', use: '`RowTile`' },
    { need: 'An icon with a meaning', use: '`IconMark`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Without `src`, the initials of `name` are displayed.',
      file: 'basic',
    },
    {
      title: 'Status dot',
      text: '`dot` displays presence or a notification. Use a different shape for each status.',
      file: 'dot',
    },
    {
      title: 'Avatar group',
      text: '`maxVisible` limits the number of avatars.',
      file: 'group',
    },
  ],
  interactions: [],
  accessibility: [
    'The avatar is an image named by `name`. Set `isDecorative` when the name is displayed next to it.',
    '`dot` requires a `label`.',
    'An `AvatarGroup` requires an `aria-label`.',
  ],
  properties: {
    main: ['name', 'src', 'size'],
    groups: [
      {
        title: 'Appearance',
        isOpen: true,
        names: ['dot', 'radius', 'initials'],
      },
      {
        title: 'Accessibility and layout',
        names: ['isDecorative', 'className'],
      },
    ],
  },
  parts: [
    {
      name: 'AvatarGroup',
      summary: 'Displays several avatars in a row.',
      properties: {
        main: ['aria-label', 'items', 'children'],
        groups: [
          {
            title: 'Appearance',
            isOpen: true,
            names: ['maxVisible', 'size', 'radius'],
          },
          { title: 'Layout', names: ['className'] },
        ],
      },
    },
  ],
  words: {
    group: 'avatarGroup',
    example:
      '<I18nProvider messages={{ avatarGroup: { moreLabel: (count) => `${String(count)} others` } }}>\n  <App />\n</I18nProvider>',
  },
};
