import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersWithForecast = () => (
  <CartesianChart
    aria-label='Orders and forecast by day'
    series={[
      {
        type: 'line',
        name: 'Orders',
        data: [82, 78, 89, 92, 118, 135, 140],
        // Points after Thursday (index 3) are projected.
        zones: [{ value: 3 }, { dashStyle: 'Dash' }],
      },
      {
        type: 'line',
        name: 'Returns',
        data: [9, 14, 22, 27, 18, 12, 8],
        zoneAxis: 'y',
        zones: [{ value: 20 }, { color: 'var(--patina-clr-error)' }],
      },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders this week'
  />
);
OrdersWithForecast.displayName = 'OrdersWithForecast';

export default OrdersWithForecast;
