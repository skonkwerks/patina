import { CartesianChart, type CartesianChartSeries } from '@skonkwerks/patina';

const HOUR = 60 * 60 * 1000;
/** The shop's day, in hours from 8 AM UTC: the last hour is still in progress. */
const OPEN = Date.UTC(2026, 11, 1, 8);
const hours = (minutes: readonly number[]) =>
  minutes.map((y, index) => ({ x: OPEN + index * HOUR, y }));
const LAST = OPEN + 11 * HOUR;

/** The hour still in progress, drawn dashed: its value may still change. */
const inProgress = [{ value: LAST - HOUR / 2 }, { dashStyle: 'Dash' as const }];

/** How long an order waited to be packed, at the median and the 95th percentile, hour by hour. */
const SERIES: readonly CartesianChartSeries[] = [
  {
    type: 'line',
    name: 'p50',
    data: hours([18, 22, 25, 31, 38, 44, 41, 36, 33, 29, 26, 24]),
    zones: inProgress,
  },
  {
    type: 'line',
    name: 'p95',
    data: hours([35, 41, 48, 62, 75, 88, 84, 70, 64, 55, 50, 46]),
    zones: inProgress,
  },
  { type: 'y-threshold', name: 'Target', value: 60 },
];

/**
 * A day's trend in two lines against a target, the hour still in progress dashed: the pointer or
 * the arrow keys move the crosshair, Enter or a press pins its tooltip, and the Table view shows
 * the same numbers.
 */
const C = () => (
  <CartesianChart
    aria-label='Time to pack an order'
    aria-description='The p95 rose above the 60 minute target from 11 AM to 4 PM, peaking at 88 minutes at 1 PM.'
    series={SERIES}
    emptyState='No orders packed today'
    xAxis={{ type: 'datetime', title: 'Time (UTC)' }}
    yAxis={{
      title: 'Time to pack',
      valueFormatter: (minutes) => `${String(minutes)} min`,
    }}
    className='w-full'
  />
);
C.displayName = 'Trend';

export default C;
