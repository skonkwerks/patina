import type { ComponentDoc } from './types.js';

export const colorAreaDoc: ComponentDoc = {
  name: 'ColorArea',
  slug: 'colorarea',
  title: 'Color area',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A two-dimensional area for adjusting two channels of a color.',
  uses: ['Users adjust a color visually.'],
  alternatives: [
    { need: 'One channel', use: '`ColorSlider`' },
    { need: 'A complete field', use: '`ColorPicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`xChannel` and `yChannel` determine the channels.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Arrow keys adjust the channels.',
    'Set `aria-label` when a page contains several areas.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `value`, `onChange`, `colorSpace`, `xChannel` and `yChannel`, are passed to React Aria's [ColorArea](https://react-aria.adobe.com/ColorArea), which also documents the keyboard interaction.",
};
