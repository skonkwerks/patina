import { PieChart } from '@skonkwerks/patina';

const OrdersByChannel = () => (
  <PieChart
    aria-label='Orders by channel'
    series={{
      type: 'pie',
      name: 'Orders',
      data: [
        { id: 'online', name: 'Online', y: 657 },
        { id: 'store', name: 'In store', y: 438 },
        { id: 'phone', name: 'Phone', y: 366 },
      ],
    }}
    emptyState='No orders this week'
  />
);
OrdersByChannel.displayName = 'OrdersByChannel';

export default OrdersByChannel;
