import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  TimeRangePicker,
} from '@skonkwerks/patina';

import SavedRange from './saved.js';

const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '15m', amount: 15, unit: 'minute' },
  { type: 'relative', key: '1h', amount: 1, unit: 'hour' },
  { type: 'relative', key: '12h', amount: 12, unit: 'hour' },
];

/** Ranges that end now, by name or as a number and a unit. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  return (
    <div className='flex w-full flex-col gap-2'>
      <TimeRangePicker
        className='w-120 max-w-full'
        label='Show'
        ranges='relative'
        relativeOptions={RANGES}
        value={range}
        onChange={setRange}
      />
      <SavedRange value={range} />
    </div>
  );
};
C.displayName = 'RelativeOnly';

export default C;
