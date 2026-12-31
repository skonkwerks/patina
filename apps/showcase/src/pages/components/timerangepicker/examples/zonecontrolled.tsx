import { useState } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

const SavedTimeZone = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  const [timeZone, setTimeZone] = useState(() =>
    localStorage.getItem('shop.timezone') === 'UTC' ? 'UTC' : 'local',
  );
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Time range'
      ranges='absolute'
      timeZone={timeZone}
      onTimeZoneChange={(next) => {
        setTimeZone(next);
        localStorage.setItem('shop.timezone', next);
      }}
      value={range}
      onChange={setRange}
    />
  );
};
SavedTimeZone.displayName = 'SavedTimeZone';

export default SavedTimeZone;
