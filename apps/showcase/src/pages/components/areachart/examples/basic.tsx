import { CartesianChart } from '@skonkwerks/patina';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StorageUsed = () => (
  <CartesianChart
    aria-label='Storage used by month'
    series={[
      { type: 'area', name: 'Storage', data: [210, 248, 295, 330, 402, 455] },
    ]}
    xAxis={{ type: 'category', categories: MONTHS }}
    yAxis={{
      title: 'Storage used',
      valueFormatter: (size) => `${String(size)} GB`,
    }}
    emptyState='No storage used'
  />
);
StorageUsed.displayName = 'StorageUsed';

export default StorageUsed;
