import { CartesianChart } from '@skonkwerks/patina';

/** Three measures of each product at once: its price, its rating, and, as its area, its sales. */
const C = () => (
  <CartesianChart
    aria-label='Price, rating and sales'
    series={[
      {
        type: 'bubble',
        name: 'Kitchen',
        data: [
          { x: 14, y: 4.7, size: 184 },
          { x: 48, y: 4.4, size: 122 },
          { x: 32, y: 3.9, size: 63 },
        ],
      },
      {
        type: 'bubble',
        name: 'Home',
        data: [
          { x: 18, y: 4.5, size: 97 },
          { x: 60, y: 4.1, size: 38 },
          { x: 25, y: 4.2, size: 151 },
        ],
      },
    ]}
    sizeAxis={{ title: 'Sold a week' }}
    xAxis={{
      title: 'Price',
      valueFormatter: (dollars) => `$${String(dollars)}`,
    }}
    yAxis={{ title: 'Rating' }}
    emptyState='No products to compare'
    className='w-full'
  />
);
C.displayName = 'ThreeMeasures';

export default C;
