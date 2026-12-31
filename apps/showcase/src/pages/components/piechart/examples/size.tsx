import { PieChart } from '@skonkwerks/patina';

const OrdersInACard = () => (
  <section className='border-surface-border flex h-96 flex-col gap-2 rounded-lg border p-4'>
    <h4 id='orders-card' className='text-sm font-semibold'>
      Orders by channel
    </h4>
    <div className='min-h-0 flex-1'>
      <PieChart
        aria-labelledby='orders-card'
        isFullHeight
        series={{
          type: 'donut',
          name: 'Orders',
          data: [
            { id: 'online', name: 'Online', y: 657 },
            { id: 'store', name: 'In store', y: 438 },
            { id: 'phone', name: 'Phone', y: 366 },
          ],
        }}
        innerAreaTitle='1,461'
        innerAreaDescription='orders'
        emptyState='No orders this week'
      />
    </div>
  </section>
);
OrdersInACard.displayName = 'OrdersInACard';

export default OrdersInACard;
