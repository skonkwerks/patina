import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersByDay = () => (
  <CartesianChart
    aria-label='Orders by day'
    series={[
      { type: 'column', name: 'Orders', data: [82, 78, 89, 92, 118, 165, 130] },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders this week'
  />
);
OrdersByDay.displayName = 'OrdersByDay';

export default OrdersByDay;
