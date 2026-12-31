import { CartesianChart } from '@skonkwerks/patina';

const PRODUCTS = [
  'Stoneware mug',
  'Linen tea towel',
  'Walnut serving board',
  'Beeswax candle',
  'Enamel colander',
];

const SalesByChannel = () => (
  <CartesianChart
    aria-label='Units sold by product and channel'
    series={[
      { type: 'column', name: 'Online', data: [110, 84, 90, 41, 38] },
      { type: 'column', name: 'In store', data: [74, 67, 32, 56, 25] },
    ]}
    stacking='normal'
    isInverted
    xAxis={{ type: 'category', categories: PRODUCTS }}
    yAxis={{ title: 'Units sold' }}
    emptyState='No sales this week'
  />
);
SalesByChannel.displayName = 'SalesByChannel';

export default SalesByChannel;
