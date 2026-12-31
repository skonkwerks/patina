import type { ComponentDoc } from './types.js';

export const timeFieldDoc: ComponentDoc = {
  name: 'TimeField',
  slug: 'timefield',
  title: 'Time field',
  group: '/components/dates',
  source: 'aria/timefield',
  summary: 'A field for entering a time of day.',
  uses: ['Users enter the time of an event or a deadline.'],
  alternatives: [
    {
      need: 'A date and time',
      use: '`DatePicker` with `granularity="minute"`',
    },
    { need: 'A time range of a dashboard', use: '`TimeRangePicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value is a `Time` of `@internationalized/date`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The label is the accessible name. `description` and `errorMessage` are announced with the field.',
  ],
  properties: {
    main: ['label'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'errorMessage'],
      },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `hourCycle` and `granularity`, are passed to React Aria's [TimeField](https://react-aria.adobe.com/TimeField), which also documents the keyboard interaction.",
};
