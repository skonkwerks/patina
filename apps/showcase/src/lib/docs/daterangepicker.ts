import type { ComponentDoc } from './types.js';

export const dateRangePickerDoc: ComponentDoc = {
  name: 'DateRangePicker',
  slug: 'daterangepicker',
  title: 'Date range picker',
  group: '/components/dates',
  source: 'aria/daterangepicker',
  summary: 'Two date fields with a button that opens a range calendar.',
  uses: ['Users select a period, such as the dates of a stay.'],
  alternatives: [
    {
      need: 'The time range of a dashboard, including relative ranges',
      use: '`TimeRangePicker`',
    },
    { need: 'A single date', use: '`DatePicker`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value contains `start` and `end`.',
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
    "Other properties, such as `value`, `onChange` and `minValue`, are passed to React Aria's [DateRangePicker](https://react-aria.adobe.com/DateRangePicker), which also documents the keyboard interaction.",
};
