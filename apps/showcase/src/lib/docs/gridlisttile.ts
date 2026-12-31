import type { ComponentDoc } from './types.js';

export const gridListTileDoc: ComponentDoc = {
  name: 'GridListTile',
  slug: 'gridlisttile',
  title: 'Grid list tile',
  group: '/components/collections',
  source: 'aria/gridlist',
  summary: 'A tile with custom content in a grid list.',
  uses: ['Items are displayed as cards in several columns.'],
  alternatives: [
    { need: 'Pictures with a title', use: '`MediaStripItem`' },
    { need: 'Rows', use: '`GridListRow`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Set `layout="grid"` on the `GridList`, and the columns with `className`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['`textValue` is the accessible name and is required.'],
  properties: { main: ['textValue', 'children', 'className'], groups: [] },
  inherited:
    "Other properties, such as `id`, `href` and `onAction`, are passed to React Aria's [GridList](https://react-aria.adobe.com/GridList), which also documents the keyboard interaction.",
};
