import type { ComponentDoc } from './types.js';

export const datePickerDoc: ComponentDoc = {
  name: 'DatePicker',
  slug: 'datepicker',
  title: 'Date picker',
  group: '/components/dates',
  source: 'aria/datepicker',
  summary: 'A date field with a button that opens a calendar.',
  uses: ['Users select a date near today or depending on the weekday.'],
  alternatives: [
    { need: 'A known date', use: '`DateField`' },
    { need: 'A range', use: '`DateRangePicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value is a date object of `@internationalized/date`. With `granularity="minute"`, the field also contains the time.',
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
    "Other properties, such as `value`, `onChange`, `minValue` and `isDateUnavailable`, are passed to React Aria's [DatePicker](https://react-aria.adobe.com/DatePicker), which also documents the keyboard interaction.",
};
