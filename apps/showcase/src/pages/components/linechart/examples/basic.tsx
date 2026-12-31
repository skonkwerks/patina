import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DeliveryTime = () => (
  <CartesianChart
    aria-label='Delivery time by day'
    series={[
      { type: 'line', name: 'p50', data: [24, 22, 26, 25, 31, 38, 29] },
      { type: 'line', name: 'p95', data: [41, 39, 52, 47, 68, 85, 56] },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{
      title: 'Delivery time',
      valueFormatter: (minutes) => `${String(minutes)} min`,
    }}
    emptyState='No deliveries this week'
  />
);
DeliveryTime.displayName = 'DeliveryTime';

export default DeliveryTime;
