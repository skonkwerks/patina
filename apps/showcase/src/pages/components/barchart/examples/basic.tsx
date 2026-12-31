import { CartesianChart } from '@skonkwerks/patina';

const PRODUCTS = [
  'Stoneware mug',
  'Linen tea towel',
  'Walnut serving board',
  'Beeswax candle',
  'Enamel colander',
];

const BestSellers = () => (
  <CartesianChart
    aria-label='Best-selling products'
    series={[
      { type: 'column', name: 'Units sold', data: [184, 151, 122, 97, 63] },
    ]}
    isInverted
    xAxis={{ type: 'category', categories: PRODUCTS }}
    yAxis={{ title: 'Units sold' }}
    emptyState='No sales this week'
  />
);
BestSellers.displayName = 'BestSellers';

export default BestSellers;
