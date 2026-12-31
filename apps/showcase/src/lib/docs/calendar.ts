import type { ComponentDoc } from './types.js';

export const calendarDoc: ComponentDoc = {
  name: 'Calendar',
  slug: 'calendar',
  title: 'Calendar',
  group: '/components/dates',
  source: 'aria/calendar',
  summary: 'A calendar for selecting one or several dates.',
  uses: [
    'The calendar is always visible, such as beside a list of appointments.',
  ],
  alternatives: [
    { need: 'A field in a form', use: '`DatePicker`' },
    { need: 'A range', use: '`RangeCalendar`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value is a date object of `@internationalized/date`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Set `aria-label` to describe the purpose of the calendar.'],
  properties: { main: ['errorMessage', 'className'], groups: [] },
  inherited:
    "Other properties, such as `value`, `onChange`, `visibleDuration` and `isDateUnavailable`, are passed to React Aria's [Calendar](https://react-aria.adobe.com/Calendar), which also documents the keyboard interaction.",
};
