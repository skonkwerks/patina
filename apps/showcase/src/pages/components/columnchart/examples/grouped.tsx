import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersByWeek = () => (
  <CartesianChart
    aria-label='Orders by day, this week and last week'
    series={[
      {
        type: 'column',
        name: 'Last week',
        data: [75, 80, 84, 88, 104, 149, 121],
      },
      {
        type: 'column',
        name: 'This week',
        data: [82, 78, 89, 92, 118, 165, 130],
      },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders'
  />
);
OrdersByWeek.displayName = 'OrdersByWeek';

export default OrdersByWeek;
