import {
  type CalendarDate,
  getLocalTimeZone,
  today,
} from '@internationalized/date';
import { useState } from 'react';

import { DatePicker, DateRangePicker } from '@skonkwerks/patina';

import { FIELD, type Range, spoken, spokenRange } from './words.js';

/** How many days ahead a trip may run, said in the field's description and held by its last day. */
const TRIP_DAYS = 60;

/** A date picker and a range picker, each limited to the weeks ahead. */
const C = () => {
  const start = today(getLocalTimeZone());
  const [due, setDue] = useState<CalendarDate | null>(null);
  const [trip, setTrip] = useState<Range | null>(() => ({
    start: start.add({ days: 7 }),
    end: start.add({ days: 10 }),
  }));
  return (
    <>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <DatePicker
          label='Due date'
          description='Any day from today on.'
          minValue={start}
          value={due}
          onChange={setDue}
        />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {due === null ? 'No due date' : `Due ${spoken(due)}`}
        </p>
      </div>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <DateRangePicker
          label='Trip dates'
          description={`Within the next ${String(TRIP_DAYS)} days.`}
          minValue={start}
          maxValue={start.add({ days: TRIP_DAYS })}
          value={trip}
          onChange={setTrip}
        />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {spokenRange(trip)}
        </p>
      </div>
    </>
  );
};
C.displayName = 'Pickers';

export default C;
