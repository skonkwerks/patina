import { CartesianChart } from '@skonkwerks/patina';

const PRODUCTS = [
  'Stoneware mug',
  'Linen tea towel',
  'Walnut serving board',
  'Beeswax candle',
  'Enamel colander',
];

const SalesForecast = () => (
  <CartesianChart
    aria-label='Forecast units sold by product'
    series={[
      { type: 'column', name: 'Forecast', data: [184, 151, 122, 97, 63] },
      {
        type: 'errorbar',
        name: '95% interval',
        linkedTo: ':previous',
        data: [
          { low: 165, high: 205 },
          { low: 138, high: 166 },
          { low: 101, high: 140 },
          { low: 88, high: 108 },
          { low: 49, high: 75 },
        ],
      },
    ]}
    isInverted
    xAxis={{ type: 'category', categories: PRODUCTS }}
    yAxis={{ title: 'Units' }}
    emptyState='No forecast available'
  />
);
SalesForecast.displayName = 'SalesForecast';

export default SalesForecast;
