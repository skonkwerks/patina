import type { ComponentDoc } from './types.js';

export const colorFieldDoc: ComponentDoc = {
  name: 'ColorField',
  slug: 'colorfield',
  title: 'Color field',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A text field for a hexadecimal color.',
  uses: ['Users know the value of the color.'],
  alternatives: [{ need: 'Selecting a color visually', use: '`ColorPicker`' }],
  examples: [
    {
      title: 'Basic',
      text: 'Invalid text is replaced by the previous color when the field loses focus.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    '`label` or `aria-label` is required for a hexadecimal color.',
  ],
  properties: {
    main: ['label'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: [
          'description',
          'optionalText',
          'info',
          'errorMessage',
          'placeholder',
        ],
      },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `channel` and `colorSpace`, are passed to React Aria's [ColorField](https://react-aria.adobe.com/ColorField), which also documents the keyboard interaction.",
};
