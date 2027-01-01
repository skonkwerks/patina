import { CartesianChart } from '@skonkwerks/patina';

const WEEKS = [
  'Sep 7',
  'Sep 14',
  'Sep 21',
  'Sep 28',
  'Oct 5',
  'Oct 12',
  'Oct 19',
  'Oct 26',
  'Nov 2',
  'Nov 9',
  'Nov 16',
  'Nov 23',
];

/** The work finished against all the work planned, whose line steps up when work is added. */
const BurnUp = () => (
  <CartesianChart
    aria-label='Burn-up'
    aria-description='342 of 430 planned tasks are complete. The plan grew from 360 to 430 tasks.'
    isFullHeight
    series={[
      {
        type: 'area',
        name: 'Completed',
        data: [18, 41, 66, 95, 128, 151, 183, 214, 246, 271, 309, 342],
      },
      {
        type: 'line',
        name: 'Planned',
        data: [360, 360, 360, 385, 385, 385, 385, 410, 410, 410, 430, 430],
        dashStyle: 'Dash',
      },
    ]}
    xAxis={{ type: 'category', categories: WEEKS }}
    yAxis={{ title: 'Tasks' }}
    emptyState='No tasks planned'
  />
);
BurnUp.displayName = 'BurnUp';

export default BurnUp;
