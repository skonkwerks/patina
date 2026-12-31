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

const OrderPeriod = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '7d',
    amount: 7,
    unit: 'day',
  });
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Time range'
      relativeOptions={options}
      value={range}
      onChange={setRange}
    />
  );
};
OrderPeriod.displayName = 'OrderPeriod';

export default OrderPeriod;
