import type { ComponentDoc } from './types.js';

export const timeRangePickerDoc: ComponentDoc = {
  name: 'TimeRangePicker',
  slug: 'timerangepicker',
  title: 'Time range picker',
  group: '/components/timerange',
  source: 'composites/timerangepicker',
  summary:
    'Selects a time range for charts and queries: a relative range that ends now, or an absolute range between two dates and times.',
  uses: [
    'Users select the period that a dashboard, chart or log displays.',
    'A stored selection such as "last 7 days" must remain relative to the current time.',
  ],
  alternatives: [
    { need: 'Two calendar dates in a form', use: '`DateRangePicker`' },
    { need: 'A single date or time', use: '`DatePicker` or `TimeField`' },
    { need: 'A few fixed periods', use: '`ToggleGroup` or `Select`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`value` is controlled and `null` without a selection. `relativeOptions` defines the predefined ranges; users can also enter a custom duration or select an absolute range.',
      file: 'basic',
    },
    {
      title: 'Start and end times',
      text: '`timeRangeBounds` converts the value to milliseconds, for a query or for the `min` and `max` of a chart axis. Pass it the same time zone as the picker.',
      file: 'bounds',
    },
    {
      title: 'Relative ranges only',
      text: 'Set `ranges` to `relative` or `absolute` to offer one type.',
      file: 'relative',
    },
    {
      title: 'Dates without times',
      text: 'With `isDateOnly`, an absolute range consists of ISO dates, and the end date is included.',
      file: 'dates',
    },
    {
      title: 'Time zone',
      text: '`timeZone` determines how absolute times are entered and displayed. The value is always in UTC. Pass an IANA name to fix the time zone, such as that of a store.',
      file: 'zone',
    },
    {
      title: 'Controlled time zone',
      text: "Without `timeZone`, the picker keeps the user's choice of local time or UTC while it is mounted. Pass `timeZone` and `onTimeZoneChange` to control it, such as to restore it in the next session.",
      file: 'zonecontrolled',
    },
    {
      title: 'Validation',
      text: '`validate` runs when the range is applied. The returned message is displayed in the popover, which stays open.',
      file: 'validation',
    },
  ],
  interactions: [
    {
      title: 'Field',
      rows: [
        { input: 'Click, `Enter` or `Space`', result: 'Opens the popover.' },
        {
          input: 'Clear button',
          result:
            'Sets the value to `null`. Not displayed when `isClearable` is `false`.',
        },
      ],
    },
    {
      title: 'Popover',
      rows: [
        {
          input: 'Arrow keys on the relative ranges',
          result: 'Select a range.',
        },
        { input: 'Arrow keys in the calendar', result: 'Move between days.' },
        {
          input: '`Enter` in the calendar',
          result: 'Selects the start, then the end of the range.',
        },
        {
          input: 'Apply',
          result:
            'Validates the range, calls `onChange` and closes the popover.',
        },
        {
          input: 'Cancel, `Escape` or a click outside',
          result: 'Closes the popover without changing the value.',
        },
      ],
    },
  ],
  accessibility: [
    'A visible `label` or an `aria-label` is required. The field is announced with its name and the selected range.',
    '`description` and `errorMessage` are associated with the field through `aria-describedby`.',
    'The popover is a dialog that contains and restores focus.',
    'Dates, durations and time zone names are formatted in the current locale.',
  ],
  properties: {
    main: ['value', 'onChange', 'label', 'aria-label'],
    groups: [
      {
        title: 'Ranges',
        isOpen: true,
        names: [
          'relativeOptions',
          'ranges',
          'isDateOnly',
          'isClearable',
          'validate',
        ],
      },
      {
        title: 'Time zone',
        isOpen: true,
        names: ['timeZone', 'onTimeZoneChange'],
      },
      {
        title: 'Field',
        names: [
          'description',
          'errorMessage',
          'placeholder',
          'optionalText',
          'info',
          'isDisabled',
        ],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  types: [
    'TimeRange',
    'RelativeTimeRange',
    'AbsoluteTimeRange',
    'RelativeTimeOption',
    'TimeUnit',
    'TimeRangeKinds',
    'TimeRangeBounds',
  ],
  functions: ['timeRangeBounds'],
  words: {
    group: 'timeRange',
    example:
      "<I18nProvider messages={{ timeRange: { relativeOptionsLabel: 'Quick ranges' } }}>\n  <App />\n</I18nProvider>",
  },
};
