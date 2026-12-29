import { CartesianChart } from '@skonkwerks/patina';

const PRODUCTS = [
  'Stoneware mug',
  'Linen tea towel',
  'Walnut serving board',
  'Beeswax candle',
  'Enamel colander',
];

/**
 * A ranking as horizontal bars, which leave room for long names, each with the range its next week
 * is likely to fall in.
 */
const C = () => (
  <CartesianChart
    aria-label='Best sellers'
    series={[
      { type: 'column', name: 'Sold a week', data: [184, 151, 122, 97, 63] },
      {
        type: 'errorbar',
        name: 'Likely next week',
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
    yAxis={{ title: 'Sold a week' }}
    emptyState='Nothing sold this week'
    className='w-full'
  />
);
C.displayName = 'Ranking';

export default C;
