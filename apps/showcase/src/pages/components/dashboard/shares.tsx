import { useState } from 'react';

import { PieChart } from '@skonkwerks/patina';

const ENDINGS = [
  { id: 'delivered', name: 'Delivered', y: 1_204 },
  { id: 'returned', name: 'Returned', y: 168 },
  { id: 'cancelled', name: 'Cancelled', y: 86 },
  { id: 'lost', name: 'Lost', y: 3 },
];
const ALL = ENDINGS.reduce((sum, { y }) => sum + y, 0);

/**
 * How each order ended, every order in exactly one part. The page holds the parts shown, so the
 * figure in the middle is always their sum.
 */
const C = () => {
  const [visible, setVisible] = useState(ENDINGS.map(({ id }) => id));
  const shown = ENDINGS.filter(({ id }) => visible.includes(id)).reduce(
    (sum, { y }) => sum + y,
    0,
  );
  return (
    <PieChart
      aria-label='How orders end'
      aria-description='1,204 of 1,461 orders were delivered.'
      series={{ type: 'donut', name: 'Orders', data: ENDINGS }}
      visibleSegments={visible}
      onVisibleSegmentsChange={setVisible}
      innerAreaTitle={shown.toLocaleString('en-US')}
      innerAreaDescription={
        shown === ALL ? 'orders' : `of ${ALL.toLocaleString('en-US')} shown`
      }
      emptyState='No orders ended this week'
      className='w-full'
    />
  );
};
C.displayName = 'Shares';

export default C;
