import { HeatmapChart } from '@skonkwerks/patina';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const CHANGES = [
  { region: 'North', values: [0.12, 0.08, -0.03, 0.15] },
  { region: 'East', values: [-0.06, 0.02, 0.05, 0.09] },
  { region: 'South', values: [0.21, 0.17, 0.11, 0.04] },
  { region: 'West', values: [-0.14, -0.09, -0.02, 0.01] },
];

const SERIES = {
  name: 'Change in sales',
  data: CHANGES.flatMap(({ region, values }) =>
    values.map((value, index) => ({
      x: QUARTERS[index] ?? '',
      y: region,
      value,
    })),
  ),
};

const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  signDisplay: 'exceptZero',
});

const ChangeByRegion = () => (
  <HeatmapChart
    hasCellValues
    aria-label='Change in sales by region and quarter'
    series={SERIES}
    colorScale={{ midpoint: 0 }}
    formatValue={(value) => percent.format(value)}
    emptyState='No sales this year'
  />
);
ChangeByRegion.displayName = 'ChangeByRegion';

export default ChangeByRegion;
