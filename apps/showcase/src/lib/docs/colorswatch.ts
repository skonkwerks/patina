import type { ComponentDoc } from './types.js';

export const colorSwatchDoc: ComponentDoc = {
  name: 'ColorSwatch',
  slug: 'colorswatch',
  title: 'Color swatch',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A preview of a color.',
  uses: ['A color is displayed beside its name or value.'],
  alternatives: [{ need: 'Selecting a color', use: '`ColorSwatchPicker`' }],
  examples: [
    {
      title: 'Basic',
      text: 'Transparent colors are displayed on a checkerboard.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The accessible name describes the color in words. `colorName` replaces it.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `color` and `colorName`, are passed to React Aria's [ColorSwatch](https://react-aria.adobe.com/ColorSwatch), which also documents the keyboard interaction. `size` sets the size: `sm` is 28, `md` 32 and `lg` 36 pixels.",
};
