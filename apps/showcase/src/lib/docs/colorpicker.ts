import type { ComponentDoc } from './types.js';

export const colorPickerDoc: ComponentDoc = {
  name: 'ColorPicker',
  slug: 'colorpicker',
  title: 'Color picker',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A field that opens a popover for selecting a color.',
  uses: ['Users select any color, such as the color of a brand.'],
  alternatives: [
    { need: 'One of a few colors', use: '`ColorSwatchPicker`' },
    { need: 'A known hexadecimal color', use: '`ColorField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`hexFieldLabel` is required for the default popover.',
      file: 'basic',
    },
    {
      title: 'Custom popover',
      text: '`children` replaces the content of the popover, such as to adjust transparency.',
      file: 'custom',
    },
  ],
  interactions: [],
  accessibility: [
    'The button is announced with the label and a description of the color.',
  ],
  properties: {
    main: ['label', 'aria-label', 'hexFieldLabel', 'children'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info'],
      },
      { title: 'State and layout', names: ['isDisabled', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `defaultValue` and `onChange`, are passed to React Aria's [ColorPicker](https://react-aria.adobe.com/ColorPicker), which also documents the keyboard interaction.",
};
