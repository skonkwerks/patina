import { TimelineChart } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);

const JobRunsAndReleases = () => (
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
      {
        type: 'event',
        name: 'Releases',
        data: [
          { at: at(9, 20), name: 'Version 4.1' },
          { at: at(10), name: 'Version 4.1.1' },
        ],
      },
      { type: 'x-threshold', name: 'Order cutoff', value: at(11) },
    ]}
    rowsTitle='Run'
    durationTitle='Duration'
    xAxis={{ title: 'Time (UTC)' }}
    now={at(12)}
    eventsTitle='Releases'
    emptyState='No runs this morning'
  />
);
JobRunsAndReleases.displayName = 'JobRunsAndReleases';

export default JobRunsAndReleases;
