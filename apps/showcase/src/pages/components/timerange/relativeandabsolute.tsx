import { DateFormatter, getLocalTimeZone } from '@internationalized/date';
import { useState } from 'react';

import {
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
  type TimeZone,
} from '@skonkwerks/patina';

import { useStoredPreference } from '../../../hooks/storedpreference.js';
import { SITE_LOCALE } from '../../../lib/locale.js';
import SavedRange from './saved.js';

const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '1h', amount: 1, unit: 'hour' },
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
  { type: 'relative', key: '30d', amount: 30, unit: 'day' },
];

const isTimeZone = (value: unknown): value is TimeZone =>
  value === 'local' || value === 'UTC';

/** Where a range starts and ends, in words, on the clock chosen. */
const spokenBounds = (range: TimeRange, timeZone: TimeZone) => {
  const { start, end } = timeRangeBounds(range, { timeZone });
  const format = new DateFormatter(SITE_LOCALE, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timeZone === 'local' ? getLocalTimeZone() : timeZone,
    timeZoneName: 'short',
  });
  return `${format.format(new Date(start))} to ${format.format(new Date(end))}`;
};

/** Both kinds of range, and the start and end `timeRangeBounds` gives a chart, on the clock a person chose, which the page keeps for their next visit. */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '7d',
    amount: 7,
    unit: 'day',
  });
  const [timeZone, setTimeZone] = useStoredPreference(
    'patina.sample.timezone',
    'local',
    isTimeZone,
  );
  return (
    <div className='flex w-full flex-col gap-2'>
      <TimeRangePicker
        className='w-120 max-w-full'
        label='Time range'
        description='Every chart on the page follows it.'
        relativeOptions={RANGES}
        timeZone={timeZone}
        onTimeZoneChange={setTimeZone}
        value={range}
        onChange={setRange}
      />
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {range === null ? 'No range chosen' : spokenBounds(range, timeZone)}
      </p>
      {range !== null && <SavedRange value={range} />}
    </div>
  );
};
C.displayName = 'RelativeAndAbsolute';

export default C;
