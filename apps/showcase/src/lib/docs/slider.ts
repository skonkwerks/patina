import type { ComponentDoc } from './types.js';

export const sliderDoc: ComponentDoc = {
  name: 'Slider',
  slug: 'slider',
  title: 'Slider',
  group: '/components/choices',
  source: 'aria/slider',
  summary: 'A field for selecting a number in a range by dragging.',
  uses: [
    'The approximate position in a range is more important than the exact number.',
  ],
  alternatives: [
    { need: 'An exact number', use: '`NumberField`' },
    { need: 'A rating', use: '`StarRating`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`hasValueOutput` displays the value, formatted with `formatOptions`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Arrow keys change the value by `step`.'],
  properties: {
    main: ['label', 'hasValueOutput'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `minValue`, `maxValue` and `step`, are passed to React Aria's [Slider](https://react-aria.adobe.com/Slider), which also documents the keyboard interaction.",
};
