import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
} from '@skonkwerks/patina';

import SavedRange from './saved.js';

const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
  { type: 'relative', key: '30d', amount: 30, unit: 'day' },
  { type: 'relative', key: '90d', amount: 90, unit: 'day' },
];
const DAY = 24 * 60 * 60 * 1000;
const MOST_DAYS = 31;

/** The app’s own rule, which gives the reason a range cannot be used. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  return (
    <div className='flex w-full flex-col gap-2'>
      <TimeRangePicker
        className='w-120 max-w-full'
        label='Orders placed'
        relativeOptions={RANGES}
        validate={(next) => {
          const { start, end } = timeRangeBounds(next, { timeZone: 'UTC' });
          return end - start > MOST_DAYS * DAY
            ? `Choose ${String(MOST_DAYS)} days or fewer.`
            : null;
        }}
        value={range}
        onChange={setRange}
      />
      <SavedRange value={range} />
    </div>
  );
};
C.displayName = 'WithRule';

export default C;
