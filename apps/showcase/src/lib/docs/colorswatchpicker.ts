import type { ComponentDoc } from './types.js';

export const colorSwatchPickerDoc: ComponentDoc = {
  name: 'ColorSwatchPicker',
  slug: 'colorswatchpicker',
  title: 'Color swatch picker',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A list of colors for selecting one.',
  uses: ['Users select one of a few predefined colors.'],
  alternatives: [
    { need: 'Any color', use: '`ColorPicker`' },
    { need: 'A color label or none', use: '`ColorLabelPicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`colorName` provides the accessible name of a color.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Set `aria-label` to describe the purpose of the color.',
    'The list has a single tab stop.',
  ],
  properties: { main: ['size', 'className'], groups: [] },
  inherited:
    "Other properties, such as `value` and `onChange`, are passed to React Aria's [ColorSwatchPicker](https://react-aria.adobe.com/ColorSwatchPicker), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'ColorSwatchPickerItem',
      summary: 'A color of the list.',
      properties: { main: ['colorName'], groups: [] },
    },
  ],
};
