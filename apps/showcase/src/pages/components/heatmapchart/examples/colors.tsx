import { HeatmapChart } from '@skonkwerks/patina';

const HOURS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
const WAITS = [
  { shop: 'Harbor', values: [3, 6, 14, 9, 7, 12] },
  { shop: 'Station', values: [8, 11, 24, 16, 13, 21] },
  { shop: 'Market', values: [2, 4, 9, 6, 4, 5] },
];

const SERIES = {
  name: 'Waiting time in minutes',
  data: WAITS.flatMap(({ shop, values }) =>
    values.map((value, index) => ({ x: HOURS[index] ?? '', y: shop, value })),
  ),
};

const STEPS = {
  thresholds: [8, 15],
  colors: [
    'var(--patina-clr-chart-6)',
    'var(--patina-clr-chart-4)',
    'var(--patina-clr-chart-8)',
  ],
};

const WaitingTimes = () => (
  <HeatmapChart
    hasCellValues
    aria-label='Waiting time by shop and hour'
    series={SERIES}
    colorScale={STEPS}
    emptyState='No visits today'
  />
);
WaitingTimes.displayName = 'WaitingTimes';

export default WaitingTimes;
