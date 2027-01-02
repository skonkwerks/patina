import { useState } from 'react';

import {
  HeatmapChart,
  type HeatmapChartSeries,
  ListBoxItem,
  LoadFailure,
  Select,
} from '@skonkwerks/patina';

const ORDERS: HeatmapChartSeries = {
  name: 'Orders',
  data: [
    { x: 'Mon', y: 'Online', value: 65 },
    { x: 'Tue', y: 'Online', value: 48 },
    { x: 'Wed', y: 'Online', value: 72 },
    { x: 'Mon', y: 'In store', value: 31 },
    { x: 'Tue', y: 'In store', value: 44 },
    { x: 'Wed', y: 'In store', value: 29 },
  ],
};

const STATES = [
  { id: 'loading', name: 'First load' },
  { id: 'refreshing', name: 'Refresh' },
  { id: 'empty', name: 'Empty' },
  { id: 'failed', name: 'Failed' },
  { id: 'stale', name: 'Failed refresh' },
];

const OrdersInEachState = () => {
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
      <HeatmapChart
        aria-label='Orders by channel in each state'
        chartHeight={160}
        series={hasData ? ORDERS : null}
        isPending={state === 'loading' || state === 'refreshing'}
        pendingText='Loading orders'
        error={
          (state === 'failed' || state === 'stale') && (
            <LoadFailure
              message='The orders could not be read.'
              retryLabel='Retry'
              onRetry={() => setState('refreshing')}
            />
          )
        }
        emptyState='No orders this week'
      />
    </div>
  );
};
OrdersInEachState.displayName = 'OrdersInEachState';

export default OrdersInEachState;
