import type { ComponentDoc } from './types.js';

export const linkButtonDoc: ComponentDoc = {
  name: 'LinkButton',
  slug: 'linkbutton',
  title: 'Link button',
  group: '/components/actions',
  source: 'aria/link',
  summary: 'A link with the appearance of a button.',
  uses: ['Navigation is the main action of a page or section.'],
  alternatives: [
    { need: 'Navigation in text', use: '`Link`' },
    { need: 'An action', use: '`Button`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`href` is the address of the page.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['The element is a link and is announced as such.'],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `href` and `target`, are passed to React Aria's [Link](https://react-aria.adobe.com/Link), which also documents the keyboard interaction. `variant` (`outline`, `solid`, `ghost` or `link`), `tone` (`neutral`, `primary` or `destructive`), `size` and `radius` determine the appearance.",
};
