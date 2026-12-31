import { useState } from 'react';

import {
  ListBoxItem,
  LoadFailure,
  PieChart,
  type PieChartSeries,
  Select,
} from '@skonkwerks/patina';

const ORDERS: PieChartSeries = {
  type: 'donut',
  name: 'Orders',
  data: [
    { id: 'online', name: 'Online', y: 657 },
    { id: 'store', name: 'In store', y: 438 },
    { id: 'phone', name: 'Phone', y: 366 },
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
      <PieChart
        aria-label='Orders by channel in each state'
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
