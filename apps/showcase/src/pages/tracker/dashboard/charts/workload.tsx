import { LaneChart, type LaneChartSeries } from '@skonkwerks/patina';

/** A time on the sample's day, November 24, 2026, in UTC. */
const at = (hour: number, minute = 0) => Date.UTC(2026, 10, 24, hour, minute);

const SERIES: LaneChartSeries[] = [
  {
    type: 'lane',
    id: 'design',
    name: 'Design',
    data: [
      { x: at(8), y: 30 },
      { x: at(9, 30), y: 25 },
      { x: at(13, 15), y: 28 },
    ],
  },
  {
    type: 'lane',
    id: 'web',
    name: 'Web',
    data: [
      { x: at(8), y: 34 },
      { x: at(9, 30), y: 39 },
      { x: at(11, 45), y: 33 },
    ],
  },
  {
    type: 'lane',
    id: 'mobile',
    name: 'Mobile',
    data: [
      { x: at(8), y: 24 },
      { x: at(11, 45), y: 30 },
      { x: at(13, 15), y: 27 },
    ],
  },
  {
    type: 'flow',
    id: 'handoffs',
    name: 'Tasks handed over',
    data: [
      { x: at(9, 30), from: 'design', to: 'web', amount: 5 },
      { x: at(11, 45), from: 'web', to: 'mobile', amount: 6 },
      { x: at(13, 15), from: 'mobile', to: 'design', amount: 3 },
    ],
  },
];
const X_AXIS = { type: 'datetime' } as const;
const Y_AXIS = { title: 'Open tasks', max: 45 };

/** The open tasks of each team through a day, and the tasks handed from one to another. */
const Workload = () => (
  <LaneChart
    aria-label='Workload by team'
    isFullHeight
    series={SERIES}
    xAxis={X_AXIS}
    yAxis={Y_AXIS}
    now={at(16)}
    emptyState='No open tasks'
  />
);
Workload.displayName = 'Workload';

export default Workload;
