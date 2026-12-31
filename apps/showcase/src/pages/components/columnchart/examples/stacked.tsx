import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersByChannel = () => (
  <CartesianChart
    aria-label='Orders by channel and day'
    series={[
      { type: 'column', name: 'Online', data: [42, 38, 51, 47, 63, 88, 74] },
      { type: 'column', name: 'In store', data: [31, 28, 30, 35, 44, 71, 52] },
      { type: 'column', name: 'Phone', data: [9, 12, 8, 10, 11, 6, 4] },
    ]}
    stacking='normal'
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders this week'
  />
);
OrdersByChannel.displayName = 'OrdersByChannel';

export default OrdersByChannel;
