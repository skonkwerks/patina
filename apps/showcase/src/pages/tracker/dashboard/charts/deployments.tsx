import { TimelineChart, type TimelineChartSeries } from '@skonkwerks/patina';

/** A time on the sample's day, November 24, 2026, in UTC. */
const at = (hour: number, minute = 0) => Date.UTC(2026, 10, 24, hour, minute);

const SERIES: readonly TimelineChartSeries[] = [
  {
    type: 'span',
    id: 'web',
    name: 'Web',
    data: [
      {
        id: '412',
        name: 'Web',
        description: '#412',
        start: at(8, 10),
        end: at(8, 31),
      },
      {
        id: '413',
        name: 'Web',
        description: '#413',
        start: at(9, 25),
        end: at(9, 52),
        status: { name: 'Failed', tone: 'error' },
      },
      {
        id: '414',
        name: 'Web',
        description: '#414',
        start: at(10, 5),
        end: at(10, 24),
      },
    ],
  },
  {
    type: 'span',
    id: 'mobile',
    name: 'Mobile',
    data: [
      {
        id: '88',
        name: 'Mobile',
        description: '#88',
        start: at(8, 40),
        end: at(9, 34),
      },
      {
        id: '89',
        name: 'Mobile',
        description: '#89',
        start: at(11, 20),
        end: null,
      },
    ],
  },
  {
    type: 'span',
    id: 'api',
    name: 'API',
    data: [
      {
        id: '230',
        name: 'API',
        description: '#230',
        start: at(9, 5),
        end: at(9, 18),
      },
      {
        id: '231',
        name: 'API',
        description: '#231',
        start: at(10, 40),
        end: at(10, 55),
      },
    ],
  },
  {
    type: 'event',
    id: 'releases',
    name: 'Releases',
    data: [
      { at: at(8, 31), name: 'Version 2.7' },
      { at: at(10, 24), name: 'Version 2.7.1' },
    ],
  },
];
const X_AXIS = { min: at(8), max: at(12) };
const TARGET = { after: 45 * 60_000 };

/** The morning's deployments, one of them failed and one still running, and the releases. */
const Deployments = () => (
  <TimelineChart
    aria-label='Deployments'
    isFullHeight
    series={SERIES}
    rowOrder='start'
    eventsTitle='Releases'
    rowsTitle='Deployment'
    durationTitle='Took'
    xAxis={X_AXIS}
    now={at(12)}
    target={TARGET}
    emptyState='No deployments this morning'
  />
);
Deployments.displayName = 'Deployments';

export default Deployments;
