import type { ComponentDoc } from './types.js';

export const linkDoc: ComponentDoc = {
  name: 'Link',
  slug: 'link',
  title: 'Link',
  group: '/components/actions',
  source: 'aria/link',
  summary: 'A text link.',
  uses: ['Text refers to another page.'],
  alternatives: [
    { need: 'Navigation presented as an action', use: '`LinkButton`' },
    { need: 'An action', use: '`Button`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The link is underlined, so that it can be distinguished from text without color.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The text must describe the destination without its context.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `href` and `target`, are passed to React Aria's [Link](https://react-aria.adobe.com/Link), which also documents the keyboard interaction.",
};
