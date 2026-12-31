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

const DAY = 24 * 60 * 60 * 1000;

const LimitedRange = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Time range'
      relativeOptions={options}
      validate={(next) => {
        const { start, end } = timeRangeBounds(next, { timeZone: 'local' });
        return end - start > 3 * DAY ? 'Select 3 days or fewer.' : null;
      }}
      value={range}
      onChange={setRange}
    />
  );
};
LimitedRange.displayName = 'LimitedRange';

export default LimitedRange;
