import type { ComponentDoc } from './types.js';

export const meterDoc: ComponentDoc = {
  name: 'Meter',
  slug: 'meter',
  title: 'Meter',
  group: '/components/status',
  source: 'aria/meter',
  summary: 'A labeled bar that represents a quantity in a known range.',
  uses: ['A quantity is compared with its limit, such as used storage.'],
  alternatives: [
    { need: 'The progress of an operation', use: '`ProgressBar`' },
    { need: 'A value on a dashboard', use: '`Gauge`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`tone` sets the color. `valueLabel` replaces the displayed percentage.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Do not communicate a status with color only. State it in `valueLabel` or adjacent text.',
  ],
  properties: {
    main: ['label', 'aria-label', 'value', 'tone'],
    groups: [{ title: 'Layout', names: ['className'] }],
  },
  inherited:
    "Other properties, such as `minValue`, `maxValue`, `valueLabel` and `formatOptions`, are passed to React Aria's [Meter](https://react-aria.adobe.com/Meter), which also documents the keyboard interaction.",
};
