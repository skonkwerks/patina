import { useState } from 'react';

import {
  CartesianChart,
  type CartesianChartSeries,
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
  type TimeZone,
} from '@skonkwerks/patina';

const HOUR = 60 * 60 * 1000;
/** The shop's day, in hours from 8 AM UTC: the last hour is still in progress. */
const OPEN = Date.UTC(2026, 11, 1, 8);
const hours = (minutes: readonly number[]) =>
  minutes.map((y, index) => ({ x: OPEN + index * HOUR, y }));
const LAST = OPEN + 11 * HOUR;
/** The sample's clock: the end of the hour still in progress, 8 PM UTC. */
const NOW = LAST + HOUR;

const P50 = hours([18, 22, 25, 31, 38, 44, 41, 36, 33, 29, 26, 24]);
const P95 = hours([35, 41, 48, 62, 75, 88, 84, 70, 64, 55, 50, 46]);

/** The hour still in progress, drawn dashed: its value may still change. */
const inProgress = [{ value: LAST - HOUR / 2 }, { dashStyle: 'Dash' as const }];

const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '3h', amount: 3, unit: 'hour' },
  { type: 'relative', key: '6h', amount: 6, unit: 'hour' },
  { type: 'relative', key: '12h', amount: 12, unit: 'hour' },
];

/**
 * A trend over the range a picker in its filter slot chooses: two lines against a target, the hour
 * still in progress dashed. The chart keeps the hours in the range, on an axis that spans it; the
 * pointer or the arrow keys move the crosshair, Enter or a press pins its tooltip, and the Table
 * view shows the same numbers.
 */
const C = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '12h',
    amount: 12,
    unit: 'hour',
  });
  const [timeZone, setTimeZone] = useState<TimeZone>('local');
  const bounds =
    range === null ? undefined : timeRangeBounds(range, { timeZone, now: NOW });
  const inRange = (points: typeof P50) =>
    bounds === undefined
      ? points
      : points.filter(({ x }) => x >= bounds.start && x <= bounds.end);
  const p95 = inRange(P95);
  const series: readonly CartesianChartSeries[] = [
    { type: 'line', name: 'p50', data: inRange(P50), zones: inProgress },
    { type: 'line', name: 'p95', data: p95, zones: inProgress },
    { type: 'y-threshold', name: 'Target', value: 60 },
  ];
  return (
    <CartesianChart
      aria-label='Time to pack an order'
      // The summary is the whole day's, so it is given only while the whole day is shown.
      aria-description={
        p95.length === P95.length
          ? 'The p95 rose above the 60 minute target three hours into the day, peaked at 88 minutes two hours later and stayed above it until the eighth hour.'
          : undefined
      }
      filter={{
        additionalFilters: (
          <TimeRangePicker
            aria-label='Time range'
            value={range}
            onChange={setRange}
            timeZone={timeZone}
            onTimeZoneChange={setTimeZone}
            relativeOptions={RANGES}
            className='w-72 max-w-full'
          />
        ),
      }}
      series={series}
      isZoomable
      emptyState='No orders packed in this range'
      xAxis={{
        type: 'datetime',
        title: timeZone === 'UTC' ? 'Time (UTC)' : 'Time (local)',
        timeZone,
        min: bounds?.start,
        max: bounds?.end,
      }}
      yAxis={{
        title: 'Time to pack',
        valueFormatter: (minutes) => `${String(minutes)} min`,
      }}
      className='w-full'
    />
  );
};
C.displayName = 'Trend';

export default C;
