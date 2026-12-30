import { useState } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

import SavedRange from './saved.js';

/** Two times typed and shown on New York’s clock; the value is in UTC. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'absolute',
    startDate: '2026-12-01T14:00:00.000Z',
    endDate: '2026-12-04T22:00:00.000Z',
  });
  return (
    <div className='flex w-full flex-col gap-2'>
      <TimeRangePicker
        className='w-120 max-w-full'
        label='Opening hours'
        ranges='absolute'
        timeZone='America/New_York'
        value={range}
        onChange={setRange}
      />
      <SavedRange value={range} />
    </div>
  );
};
C.displayName = 'InTimeZone';

export default C;
