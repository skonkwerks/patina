import { HeatmapChart } from '@skonkwerks/patina';

const WEEKS = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
const DELAYS = [
  { carrier: 'Road', values: [4, 9, 12, 31, 22, 7] },
  { carrier: 'Rail', values: [2, 3, 8, 14, 11, 6] },
  { carrier: 'Sea', values: [18, 26, 41, 52, null, 35] },
];

const SERIES = {
  name: 'Late deliveries',
  data: DELAYS.flatMap(({ carrier, values }) =>
    values.map((value, index) => ({
      x: WEEKS[index] ?? '',
      y: carrier,
      value,
    })),
  ),
};

const LateDeliveries = () => (
  <HeatmapChart
    aria-label='Late deliveries by carrier and week'
    series={SERIES}
    colorScale={{ thresholds: [5, 10, 25, 50] }}
    emptyState='No deliveries'
  />
);
LateDeliveries.displayName = 'LateDeliveries';

export default LateDeliveries;
