import { useState } from 'react';

import {
  LaneChart,
  type LaneChartSeries,
  ListBoxItem,
  LoadFailure,
  Select,
} from '@skonkwerks/patina';

const STATES = [
  { id: 'loading', name: 'Initial load' },
  { id: 'refreshing', name: 'Refresh' },
  { id: 'empty', name: 'Empty' },
  { id: 'failed', name: 'Error' },
  { id: 'stale', name: 'Error on refresh' },
];
const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const SERIES: LaneChartSeries[] = [
  {
    type: 'lane',
    id: 'harbor',
    name: 'Harbor',
    data: [
      { x: at(12), y: 12 },
      { x: at(12, 40), y: 8 },
      { x: at(16, 5), y: 11 },
      { x: at(17, 20), y: 15 },
    ],
  },
  {
    type: 'lane',
    id: 'station',
    name: 'Station',
    data: [
      { x: at(12), y: 6 },
      { x: at(12, 40), y: 10 },
      { x: at(13, 50), y: 12 },
      { x: at(15, 10), y: 7 },
      { x: at(16, 5), y: 4 },
    ],
  },
];

const BikesInEachState = () => {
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
      <LaneChart
        aria-label='Bikes at each depot in each state'
        series={hasData ? SERIES : []}
        isPending={state === 'loading' || state === 'refreshing'}
        pendingText='Loading bikes'
        error={
          (state === 'failed' || state === 'stale') && (
            <LoadFailure
              message='The bikes could not be loaded.'
              retryLabel='Retry'
              onRetry={() => setState('refreshing')}
            />
          )
        }
        xAxis={{ type: 'datetime', title: 'Time (UTC)' }}
        yAxis={{ title: 'Bikes', max: 16 }}
        now={at(18)}
        emptyState='No bikes at any depot'
      />
    </div>
  );
};
BikesInEachState.displayName = 'BikesInEachState';

export default BikesInEachState;
