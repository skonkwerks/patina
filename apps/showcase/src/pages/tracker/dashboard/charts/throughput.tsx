import { CartesianChart } from '@skonkwerks/patina';

const WEEKS = ['Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23'];

/** The tasks each team completed, stacked into the total of the week. */
const Throughput = () => (
  <CartesianChart
    aria-label='Tasks completed by team'
    isFullHeight
    series={[
      { type: 'column', name: 'Design', data: [7, 8, 6, 5, 9, 8] },
      { type: 'column', name: 'Web', data: [14, 12, 15, 11, 16, 14] },
      { type: 'column', name: 'Mobile', data: [11, 11, 11, 9, 13, 11] },
    ]}
    stacking='normal'
    xAxis={{ type: 'category', categories: WEEKS }}
    yAxis={{ title: 'Tasks' }}
    emptyState='No tasks completed'
  />
);
Throughput.displayName = 'Throughput';

export default Throughput;
