import type { PieChartProps } from '@skonkwerks/patina';
import { PieChart } from '@skonkwerks/patina';

const CHANNELS: PieChartProps['series'] = {
  type: 'pie',
  name: 'Orders',
  data: [
    { id: 'online', name: 'Online', y: 657 },
    { id: 'store', name: 'In store', y: 438 },
    { id: 'phone', name: 'Phone', y: 366 },
  ],
};

/** Where the week's orders came from, each slice named beside it with its number. */
const C = () => (
  <PieChart
    aria-label='Orders by channel'
    aria-description='657 of 1,461 orders came from the website.'
    series={CHANNELS}
    segmentDescription={({ segmentValue }) =>
      `${segmentValue.toLocaleString('en-US')} orders`
    }
    emptyState='No orders this week'
    className='w-full'
  />
);
C.displayName = 'Pie';

export default C;
