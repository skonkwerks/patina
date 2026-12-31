import { TimelineChart } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const MINUTE = 60_000;

const JobRunsAgainstTarget = () => (
  <TimelineChart
    aria-label='Jobs this morning'
    series={[
      {
        type: 'span',
        name: 'Imports',
        data: [
          {
            id: '101',
            name: 'Import orders',
            description: '#101',
            start: at(8, 5),
            end: at(8, 17),
          },
          {
            id: '103',
            name: 'Import orders',
            description: '#103',
            start: at(9, 35),
            end: at(9, 58),
          },
          {
            id: '104',
            name: 'Import orders',
            description: '#104',
            start: at(10, 4),
            end: at(10, 16),
          },
        ],
      },
      {
        type: 'span',
        name: 'Search',
        data: [
          {
            id: '102',
            name: 'Rebuild search',
            description: '#102',
            start: at(8, 20),
            end: at(8, 47),
            target: 30 * MINUTE,
          },
          {
            id: '106',
            name: 'Rebuild search',
            description: '#106',
            start: at(11, 38),
            end: null,
          },
        ],
      },
    ]}
    rowsTitle='Run'
    durationTitle='Duration'
    xAxis={{ title: 'Time (UTC)' }}
    now={at(12)}
    target={{ after: 15 * MINUTE }}
    emptyState='No runs this morning'
  />
);
JobRunsAgainstTarget.displayName = 'JobRunsAgainstTarget';

export default JobRunsAgainstTarget;
