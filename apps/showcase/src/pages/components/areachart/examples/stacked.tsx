import { CartesianChart } from '@skonkwerks/patina';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StorageByKind = () => (
  <CartesianChart
    aria-label='Storage used by kind and month'
    series={[
      { type: 'area', name: 'Images', data: [120, 139, 170, 188, 236, 270] },
      { type: 'area', name: 'Video', data: [60, 74, 85, 98, 118, 133] },
      { type: 'area', name: 'Documents', data: [30, 35, 40, 44, 48, 52] },
    ]}
    stacking='normal'
    xAxis={{ type: 'category', categories: MONTHS }}
    yAxis={{
      title: 'Storage used',
      valueFormatter: (size) => `${String(size)} GB`,
    }}
    emptyState='No storage used'
  />
);
StorageByKind.displayName = 'StorageByKind';

export default StorageByKind;
