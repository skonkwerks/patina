import { HeatmapChart } from '@skonkwerks/patina';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const SHOPS = [
  {
    name: 'Harbor shop',
    rows: [
      { product: 'Coffee', values: [42, 48, 55, 61, 70, 84] },
      { product: 'Tea', values: [30, 28, 25, 22, 18, 15] },
    ],
  },
  {
    name: 'Station shop',
    rows: [
      { product: 'Coffee', values: [12, 15, 14, 18, 21, 24] },
      { product: 'Tea', values: [8, 9, 7, 6, 6, 5] },
    ],
  },
];

/** The same ends for both charts, so a color means the same number in each. */
const COLOR_SCALE = { min: 0, max: 100 };

const CHARTS = SHOPS.map(({ name, rows }) => ({
  name,
  series: {
    name: 'Sales',
    data: rows.flatMap(({ product, values }) =>
      values.map((value, index) => ({
        x: MONTHS[index] ?? '',
        y: product,
        value,
      })),
    ),
  },
}));

const SalesByShop = () => (
  <div className='flex flex-col gap-8'>
    {CHARTS.map(({ name, series }) => (
      <section key={name} className='flex flex-col gap-3'>
        <h3 className='text-sm font-medium'>{name}</h3>
        <HeatmapChart
          hasCellValues
          aria-label={`Sales by product and month, ${name}`}
          series={series}
          colorScale={COLOR_SCALE}
          emptyState='No sales'
        />
      </section>
    ))}
  </div>
);
SalesByShop.displayName = 'SalesByShop';

export default SalesByShop;
