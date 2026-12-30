import { DateFormatter } from '@internationalized/date';
import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
} from '@skonkwerks/patina';

import { SITE_LOCALE } from '../../../lib/locale.js';

const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '1h', amount: 1, unit: 'hour' },
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
  { type: 'relative', key: '30d', amount: 30, unit: 'day' },
];

const inUtc = new DateFormatter(SITE_LOCALE, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

/** Where a range starts and ends, in words. */
const spokenBounds = (range: TimeRange) => {
  const { start, end } = timeRangeBounds(range, { timeZone: 'UTC' });
  return `${inUtc.format(new Date(start))} to ${inUtc.format(new Date(end))} UTC`;
};

/** Both kinds of range, and the start and end `timeRangeBounds` gives a chart and its query. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '7d',
    amount: 7,
    unit: 'day',
  });
  return (
    <div className='flex w-80 max-w-full flex-col gap-2'>
      <TimeRangePicker
        label='Time range'
        description='Every chart on the page follows it.'
        relativeOptions={RANGES}
        value={range}
        onChange={setRange}
      />
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {range === null ? 'No range chosen' : spokenBounds(range)}
      </p>
    </div>
  );
};
C.displayName = 'RelativeAndAbsolute';

export default C;
