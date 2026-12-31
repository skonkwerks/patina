import { useState } from 'react';

import {
  ListBoxItem,
  LoadFailure,
  Select,
  TimelineChart,
  type TimelineChartSeries,
} from '@skonkwerks/patina';

const STATES = [
  { id: 'loading', name: 'Initial load' },
  { id: 'refreshing', name: 'Refresh' },
  { id: 'empty', name: 'Empty' },
  { id: 'failed', name: 'Error' },
  { id: 'stale', name: 'Error on refresh' },
];
const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const SERIES: TimelineChartSeries[] = [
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
];

const RunsInEachState = () => {
  const [state, setState] = useState('loading');
  const hasData = state === 'refreshing' || state === 'stale';
  return (
    <div className='flex flex-col gap-6'>
      <div className='max-w-60'>
        <Select
          label='State'
          items={STATES}
          value={state}
          onChange={(value) => setState(String(value))}
        >
          {({ id, name }) => <ListBoxItem id={id}>{name}</ListBoxItem>}
        </Select>
      </div>
      <TimelineChart
        aria-label='Jobs in each state'
        series={hasData ? SERIES : []}
        isPending={state === 'loading' || state === 'refreshing'}
        pendingText='Loading runs'
        error={
          (state === 'failed' || state === 'stale') && (
            <LoadFailure
              message='The runs could not be loaded.'
              retryLabel='Retry'
              onRetry={() => setState('refreshing')}
            />
          )
        }
        xAxis={{ title: 'Time (UTC)' }}
        rowsTitle='Run'
        durationTitle='Duration'
        now={at(12)}
        emptyState='No runs this morning'
      />
    </div>
  );
};
RunsInEachState.displayName = 'RunsInEachState';

export default RunsInEachState;
