import type { ComponentDoc } from './types.js';

export const rangeCalendarDoc: ComponentDoc = {
  name: 'RangeCalendar',
  slug: 'rangecalendar',
  title: 'Range calendar',
  group: '/components/dates',
  source: 'aria/rangecalendar',
  summary: 'A calendar for selecting a range of dates.',
  uses: ['The calendar is always visible, and users select a period.'],
  alternatives: [
    { need: 'A field in a form', use: '`DateRangePicker`' },
    { need: 'Single dates', use: '`Calendar`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value contains `start` and `end`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Set `aria-label` to describe the purpose of the calendar.'],
  properties: { main: ['errorMessage', 'className'], groups: [] },
  inherited:
    "Other properties, such as `value`, `onChange`, `visibleDuration` and `allowsNonContiguousRanges`, are passed to React Aria's [RangeCalendar](https://react-aria.adobe.com/RangeCalendar), which also documents the keyboard interaction.",
};
