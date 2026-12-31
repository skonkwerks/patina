import type { ComponentDoc } from './types.js';

export const sparklineDoc: ComponentDoc = {
  name: 'Sparkline',
  slug: 'sparkline',
  title: 'Sparkline',
  group: '/components/dashboard',
  source: 'sparkline',
  summary:
    'Displays a trend as a compact line, area or column chart without axes, such as beside a number.',
  uses: [
    'A number is displayed with its recent history, such as in a `Stat` or a table row.',
    'The shape of the trend matters, not the individual values.',
  ],
  alternatives: [
    {
      need: 'Axes, a tooltip, several series or individual values',
      use: '`CartesianChart`',
    },
    { need: 'A single value within a range', use: '`Gauge`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`data` and an accessible name that describes the trend are required. The last value is highlighted.',
      file: 'basic',
    },
    {
      title: 'Variants',
      text: 'Use `line` for a measure over time, `area` for an amount and `column` for counts.',
      file: 'variants',
    },
    {
      title: 'With a stat',
      text: 'A sparkline fills the width of its container. Place it below the number it explains; the last data point and the number should be the same value.',
      file: 'stat',
    },
    {
      title: 'Fixed range',
      text: 'By default, the y range is that of the data, which exaggerates small changes. Set `min` and `max` for values with a known range, such as percentages.',
      file: 'range',
    },
    {
      title: 'Gaps and uneven intervals',
      text: 'A `null` value breaks the line, and a value between two gaps is rendered as a dot. Pass `{ x, y }` objects when the intervals between points are uneven.',
      file: 'gaps',
    },
    {
      title: 'Color and height',
      text: '`color` sets the color of the last value. Reference a theme variable so that it adapts to light and dark mode.',
      file: 'color',
    },
  ],
  interactions: [],
  accessibility: [
    'The component has the `img` role, and `aria-label` is required. Describe the trend, not the chart type, such as "Fell from 38 to 24 minutes over 7 days".',
    'Individual values are not available to assistive technology. Use `CartesianChart` when they are relevant.',
    'In right-to-left locales, time runs from right to left.',
  ],
  properties: {
    main: ['data', 'aria-label'],
    groups: [
      {
        title: 'Appearance',
        isOpen: true,
        names: ['variant', 'color', 'height'],
      },
      { title: 'Range', isOpen: true, names: ['min', 'max'] },
      { title: 'Layout', names: ['layer', 'className'] },
    ],
  },
};
