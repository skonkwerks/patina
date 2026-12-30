import { useState } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

import SavedRange from './saved.js';

/** Whole days, written as calendar dates. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'absolute',
    startDate: '2026-11-23',
    endDate: '2026-12-06',
  });
  return (
    <div className='flex w-80 max-w-full flex-col gap-2'>
      <TimeRangePicker
        label='Report dates'
        ranges='absolute'
        isDateOnly
        value={range}
        onChange={setRange}
      />
      <SavedRange value={range} />
    </div>
  );
};
C.displayName = 'DatesOnly';

export default C;
