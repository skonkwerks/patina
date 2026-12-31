import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersByDay = () => (
  <CartesianChart
    aria-label='Orders by day'
    series={[
      { type: 'column', name: 'Orders', data: [82, 78, 89, 92, 118, 165, 130] },
      {
        type: 'line',
        name: 'Last week',
        data: [75, 80, 84, 88, 104, 149, 121],
      },
      { type: 'y-threshold', name: 'Capacity', value: 150 },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders this week'
  />
);
OrdersByDay.displayName = 'OrdersByDay';

export default OrdersByDay;
