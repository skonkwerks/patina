import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
} from '@skonkwerks/patina';

const options: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '1h', amount: 1, unit: 'hour' },
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
];

const RangeBounds = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '7d',
    amount: 7,
    unit: 'day',
  });
  const bounds =
    range === null ? null : timeRangeBounds(range, { timeZone: 'local' });
  return (
    <div className='flex flex-col gap-3'>
      <TimeRangePicker
        className='w-120 max-w-full'
        label='Time range'
        relativeOptions={options}
        value={range}
        onChange={setRange}
      />
      <p className='font-mono text-sm'>
        {bounds === null
          ? 'No range'
          : `${new Date(bounds.start).toISOString()} to ${new Date(bounds.end).toISOString()}`}
      </p>
    </div>
  );
};
RangeBounds.displayName = 'RangeBounds';

export default RangeBounds;
