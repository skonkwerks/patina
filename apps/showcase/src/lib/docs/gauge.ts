import type { ComponentDoc } from './types.js';

export const gaugeDoc: ComponentDoc = {
  name: 'Gauge',
  slug: 'gauge',
  title: 'Gauge',
  group: '/components/status',
  source: 'aria/gauge',
  summary:
    'Displays a value within a known range as a small ring with the percentage in its center.',
  uses: [
    'A single value has a known minimum and maximum, such as processor load or used storage.',
    'Several such values are displayed side by side in little space.',
  ],
  alternatives: [
    { need: 'Progress toward completion', use: '`ProgressBar`' },
    {
      need: 'A linear display, or a value that needs a full label',
      use: '`Meter`',
    },
    { need: 'A value without a maximum', use: '`Stat`' },
    { need: 'Several parts of a whole', use: '`SegmentedBar` or `PieChart`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`tone` and either `label` or `aria-label` are required. The range is 0 to 100 unless `minValue` and `maxValue` are set.',
      file: 'basic',
    },
    {
      title: 'Custom range and value text',
      text: 'The ring displays the percentage of the range. `valueLabel` provides the actual value to assistive technology.',
      file: 'range',
    },
    {
      title: 'Tones',
      text: '`tone` sets the color of the ring. It is not derived from the value: apply the thresholds of the application, and state the meaning in `valueLabel` or adjacent text.',
      file: 'tones',
    },
    {
      title: 'Icon',
      text: '`icon` replaces the percentage in the center. The value remains available to assistive technology.',
      file: 'icon',
    },
    {
      title: 'Unknown value',
      text: 'Without `value`, the ring is empty and displays a dash. `valueLabel` is then required. Do not use `0` for an unknown value.',
      file: 'unknown',
    },
  ],
  interactions: [],
  accessibility: [
    'The component has the `meter` role, with the value and range provided by React Aria.',
    'The accessible name is `label`. Without a visible label, `aria-label` is required.',
    'The center of the ring is hidden from assistive technology, because the value is announced from the meter.',
    'Color must not be the only indicator of a problem. State it in `valueLabel` or adjacent text.',
  ],
  properties: {
    main: ['tone', 'label', 'aria-label'],
    groups: [
      { title: 'Value', isOpen: true, names: ['value', 'valueLabel'] },
      {
        title: 'Appearance and layout',
        isOpen: true,
        names: ['icon', 'className'],
      },
    ],
  },
  inherited:
    "Other properties, such as `minValue` and `maxValue`, are passed to React Aria's [Meter](https://react-aria.adobe.com/Meter). `formatOptions` is not supported; use `valueLabel`.",
};
