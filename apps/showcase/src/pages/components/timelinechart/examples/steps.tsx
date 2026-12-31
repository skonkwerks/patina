import { TimelineChart } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);

const JobRunsWithSteps = () => (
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
            ticks: [
              { at: at(8, 8), name: 'Downloaded' },
              { at: at(8, 14), name: 'Checked' },
            ],
            status: { name: 'Succeeded', tone: 'success' },
          },
          {
            id: '103',
            name: 'Import orders',
            description: '#103',
            start: at(8, 35),
            end: at(8, 58),
            ticks: [{ at: at(8, 41), name: 'Downloaded' }],
            status: { name: 'Failed', tone: 'error' },
          },
          {
            id: '104',
            name: 'Import orders',
            description: '#104',
            start: at(9, 4),
            end: at(9, 16),
            ticks: [
              { at: at(9, 7), name: 'Downloaded' },
              { at: at(9, 13), name: 'Checked' },
            ],
            status: { name: 'Succeeded', tone: 'success' },
          },
        ],
      },
    ]}
    rowsTitle='Run'
    durationTitle='Duration'
    xAxis={{ title: 'Time (UTC)' }}
    now={at(12)}
    emptyState='No runs this morning'
  />
);
JobRunsWithSteps.displayName = 'JobRunsWithSteps';

export default JobRunsWithSteps;
