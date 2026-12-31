import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  TimeRangePicker,
} from '@skonkwerks/patina';

const options: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '1h', amount: 1, unit: 'hour' },
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
];

const RecentActivity = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Activity'
      ranges='relative'
      relativeOptions={options}
      value={range}
      onChange={setRange}
    />
  );
};
RecentActivity.displayName = 'RecentActivity';

export default RecentActivity;
