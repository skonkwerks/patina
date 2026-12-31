import type { ComponentDoc } from './types.js';

export const colorSliderDoc: ComponentDoc = {
  name: 'ColorSlider',
  slug: 'colorslider',
  title: 'Color slider',
  group: '/components/colors',
  source: 'aria/color',
  summary: 'A slider for adjusting one channel of a color.',
  uses: ['Users adjust the hue, saturation, brightness or transparency.'],
  alternatives: [
    { need: 'Two channels', use: '`ColorArea`' },
    { need: 'An exact number', use: '`ColorField` with `channel`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`channel` determines the channel, and `hasValueOutput` displays the value.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The accessible name defaults to the localized name of the channel.',
  ],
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
    "Other properties, such as `value`, `onChange`, `channel` and `colorSpace`, are passed to React Aria's [ColorSlider](https://react-aria.adobe.com/ColorSlider), which also documents the keyboard interaction.",
};
