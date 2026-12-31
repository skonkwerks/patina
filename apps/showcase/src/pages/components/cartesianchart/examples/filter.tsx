import { useState } from 'react';

import {
  CartesianChart,
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
} from '@skonkwerks/patina';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 15);
const ORDERS = Array.from({ length: 30 }, (_, day) => ({
  x: NOW - (29 - day) * DAY,
  y: 80 + 9 * (day % 7),
}));
const RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
  { type: 'relative', key: '30d', amount: 30, unit: 'day' },
];

const OrdersInRange = () => {
  const [range, setRange] = useState<TimeRange | null>(RANGES[0] ?? null);
  const bounds =
    range === null
      ? undefined
      : timeRangeBounds(range, { timeZone: 'UTC', now: NOW });
  return (
    <CartesianChart
      aria-label='Orders in a time range'
      series={[
        {
          type: 'column',
          name: 'Orders',
          data: ORDERS.filter(
            ({ x }) =>
              bounds === undefined || (x >= bounds.start && x <= bounds.end),
          ),
        },
      ]}
      filter={{
        additionalFilters: (
          <TimeRangePicker
            aria-label='Time range'
            value={range}
            onChange={setRange}
            timeZone='UTC'
            relativeOptions={RANGES}
            className='w-64 max-w-full'
          />
        ),
      }}
      xAxis={{
        type: 'datetime',
        title: 'Date (UTC)',
        min: bounds?.start,
        max: bounds?.end,
      }}
      yAxis={{ title: 'Orders' }}
      emptyState='No orders in this range'
    />
  );
};
OrdersInRange.displayName = 'OrdersInRange';

export default OrdersInRange;
