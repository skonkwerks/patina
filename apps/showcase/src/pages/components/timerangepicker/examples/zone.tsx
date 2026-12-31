import { useState } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

const StoreHours = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'absolute',
    startDate: '2026-12-01T14:00:00.000Z',
    endDate: '2026-12-04T22:00:00.000Z',
  });
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Store hours'
      ranges='absolute'
      timeZone='America/New_York'
      value={range}
      onChange={setRange}
    />
  );
};
StoreHours.displayName = 'StoreHours';

export default StoreHours;
