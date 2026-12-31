import { useState } from 'react';

import { PieChart } from '@skonkwerks/patina';

const ENDINGS = [
  { id: 'delivered', name: 'Delivered', y: 1_204 },
  { id: 'returned', name: 'Returned', y: 168 },
  { id: 'cancelled', name: 'Cancelled', y: 89 },
];

const OrderEndings = () => {
  const [visible, setVisible] = useState(ENDINGS.map(({ id }) => id));
  const shown = ENDINGS.filter(({ id }) => visible.includes(id));
  const total = shown.reduce((sum, { y }) => sum + y, 0);
  return (
    <PieChart
      aria-label='How orders end'
      series={{ type: 'donut', name: 'Orders', data: ENDINGS }}
      innerAreaTitle={total.toLocaleString('en-US')}
      innerAreaDescription='orders'
      visibleSegments={visible}
      onVisibleSegmentsChange={setVisible}
      emptyState='No orders ended this week'
    />
  );
};
OrderEndings.displayName = 'OrderEndings';

export default OrderEndings;
