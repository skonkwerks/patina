import { useState } from 'react';

import {
  CartesianChart,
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
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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
      <CartesianChart
        aria-label='Orders by day in each state'
        series={[
          {
            type: 'line',
            name: 'Orders',
            data: hasData ? [82, 78, 89, 92, 118, 165, 130] : [],
          },
        ]}
        isPending={state === 'loading' || state === 'refreshing'}
        pendingText='Loading orders'
        error={
          (state === 'failed' || state === 'stale') && (
            <LoadFailure
              message='The orders could not be loaded.'
              retryLabel='Retry'
              onRetry={() => setState('refreshing')}
            />
          )
        }
        xAxis={{ type: 'category', categories: DAYS }}
        yAxis={{ title: 'Orders' }}
        emptyState='No orders this week'
      />
    </div>
  );
};
OrdersInEachState.displayName = 'OrdersInEachState';

export default OrdersInEachState;
