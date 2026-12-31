import { Link, PieChart } from '@skonkwerks/patina';

const OrdersWithLinks = () => (
  <PieChart
    aria-label='Orders by channel, with links'
    series={{
      type: 'pie',
      name: 'Orders',
      data: [
        { id: 'online', name: 'Online', y: 657 },
        { id: 'store', name: 'In store', y: 438 },
        { id: 'phone', name: 'Phone', y: 366 },
      ],
    }}
    tooltip={{
      details: ({ segmentValue, totalValue }) => [
        { key: 'Orders', value: segmentValue },
        { key: 'A day', value: Math.round(segmentValue / 7) },
        { key: 'Of all', value: `${segmentValue} of ${totalValue}` },
      ],
      footer: ({ segmentName }) => (
        <Link href='/components/collections'>See {segmentName} orders</Link>
      ),
    }}
    emptyState='No orders this week'
  />
);
OrdersWithLinks.displayName = 'OrdersWithLinks';

export default OrdersWithLinks;
