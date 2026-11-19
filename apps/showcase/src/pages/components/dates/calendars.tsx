import {
  type CalendarDate,
  getLocalTimeZone,
  today,
} from '@internationalized/date';
import { useState } from 'react';

import { Calendar, RangeCalendar } from '@skonkwerks/patina';

import { type Range, spoken, spokenRange } from './words.js';

/** A calendar for one day and a calendar of two months for a range, each saying what is chosen. */
const C = () => {
  const start = today(getLocalTimeZone());
  const [day, setDay] = useState<CalendarDate>(start);
  const [stay, setStay] = useState<Range | null>(() => ({
    start: start.add({ days: 3 }),
    end: start.add({ days: 6 }),
  }));
  return (
    <>
      <div className='flex flex-col gap-2'>
        <Calendar
          aria-label='Appointment date'
          minValue={start}
          value={day}
          onChange={setDay}
        />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {spoken(day)}
        </p>
      </div>
      <div className='flex flex-col gap-2'>
        <RangeCalendar
          aria-label='Stay'
          visibleDuration={{ months: 2 }}
          minValue={start}
          value={stay}
          onChange={setStay}
        />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {spokenRange(stay)}
        </p>
      </div>
    </>
  );
};
C.displayName = 'Calendars';

export default C;
