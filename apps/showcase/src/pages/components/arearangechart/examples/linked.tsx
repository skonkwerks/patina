import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const P50 = [24, 22, 26, 25, 31, 38, 29];
const P95 = [41, 39, 52, 47, 68, 85, 56];

const DeliveryPercentiles = () => (
  <CartesianChart
    aria-label='Delivery time percentiles by day'
    series={[
      {
        type: 'arearange',
        name: 'p50 to p95',
        linkedTo: ['p50', 'p95'],
        data: P50.map((low, day) => ({ low, high: P95[day] ?? null })),
      },
      { type: 'line', name: 'p50', data: P50 },
      { type: 'line', name: 'p95', data: P95, dashStyle: 'Dash' },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{
      title: 'Delivery time',
      valueFormatter: (minutes) => `${String(minutes)} min`,
    }}
    emptyState='No deliveries this week'
  />
);
DeliveryPercentiles.displayName = 'DeliveryPercentiles';

export default DeliveryPercentiles;
