import {
  type CalendarDate,
  getLocalTimeZone,
  parseTime,
  type Time,
  today,
} from '@internationalized/date';
import { useState } from 'react';

import { DateField, TimeField } from '@skonkwerks/patina';

import { FIELD, spoken, spokenTime } from './words.js';

/** A date field and a time field, each saying the value it holds. */
const C = () => {
  const [date, setDate] = useState<CalendarDate | null>(() =>
    today(getLocalTimeZone()),
  );
  const [time, setTime] = useState<Time | null>(() => parseTime('09:30'));
  return (
    <>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <DateField
          label='Start date'
          description='The first day of the project.'
          value={date}
          onChange={setDate}
        />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {date === null ? 'No date' : spoken(date)}
        </p>
      </div>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <TimeField label='Start time' value={time} onChange={setTime} />
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {time === null ? 'No time' : `Starts at ${spokenTime(time)}`}
        </p>
      </div>
    </>
  );
};
C.displayName = 'DateAndTime';

export default C;
