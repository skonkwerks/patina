import type { ComponentDoc } from './types.js';

export const colorWheelDoc: ComponentDoc = {
  name: 'ColorWheel',
  slug: 'colorwheel',
  title: 'Color wheel',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A circular slider for adjusting the hue of a color.',
  uses: ['Users adjust the hue visually.'],
  alternatives: [
    { need: 'A linear slider', use: '`ColorSlider` with `channel="hue"`' },
    { need: 'A complete field', use: '`ColorPicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`value` is a color. Only its hue changes.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Arrow keys adjust the hue.'],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `value` and `onChange`, are passed to React Aria's [ColorWheel](https://react-aria.adobe.com/ColorWheel), which also documents the keyboard interaction.",
};
