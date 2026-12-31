import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const OrdersWithTotal = () => (
  <CartesianChart
    aria-label='Orders by channel and day'
    series={[
      { type: 'column', name: 'Online', data: [42, 38, 51, 47, 63, 88, 74] },
      { type: 'column', name: 'In store', data: [31, 28, 30, 35, 44, 71, 52] },
    ]}
    stacking='normal'
    tooltip={{
      placement: 'outside',
      point: ({ item }) => ({ value: `${String(item.y ?? 0)} orders` }),
      footer: ({ items }) =>
        `Total: ${String(items.reduce((sum, { y }) => sum + (y ?? 0), 0))}`,
    }}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders this week'
  />
);
OrdersWithTotal.displayName = 'OrdersWithTotal';

export default OrdersWithTotal;
