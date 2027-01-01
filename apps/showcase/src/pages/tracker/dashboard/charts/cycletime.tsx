import { CartesianChart } from '@skonkwerks/patina';

const WEEKS = ['Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23'];
const P50 = [3.8, 3.5, 3.9, 4.2, 3.4, 3.1];
const P95 = [9.1, 8.4, 9.8, 11.2, 8.7, 7.6];

/** The days a task takes from start to finish: the typical task, the slowest of 20, and the target. */
const CycleTime = () => (
  <CartesianChart
    aria-label='Cycle time'
    isFullHeight
    series={[
      {
        type: 'arearange',
        name: 'p50 to p95',
        linkedTo: ['p50', 'p95'],
        data: P50.map((low, index) => ({ low, high: P95[index] ?? null })),
      },
      { type: 'line', name: 'p50', data: P50 },
      { type: 'line', name: 'p95', data: P95, dashStyle: 'Dash' },
      { type: 'y-threshold', name: 'Target', value: 10 },
    ]}
    xAxis={{ type: 'category', categories: WEEKS }}
    yAxis={{ title: 'Days', min: 0 }}
    emptyState='No tasks completed'
  />
);
CycleTime.displayName = 'CycleTime';

export default CycleTime;
