import { useState } from 'react';

import { PieChart, Toggle, ToggleGroup } from '@skonkwerks/patina';

const ORDERS = {
  today: [
    { id: 'online', name: 'Online', y: 96 },
    { id: 'store', name: 'In store', y: 71 },
    { id: 'phone', name: 'Phone', y: 0 },
  ],
  week: [
    { id: 'online', name: 'Online', y: 657 },
    { id: 'store', name: 'In store', y: 438 },
    { id: 'phone', name: 'Phone', y: 366 },
  ],
};

const OrdersInRange = () => {
  const [range, setRange] = useState<keyof typeof ORDERS>('week');
  return (
    <PieChart
      aria-label='Orders by channel in a range'
      series={{ type: 'pie', name: 'Orders', data: ORDERS[range] }}
      filter={{
        additionalFilters: (
          <ToggleGroup
            aria-label='Range'
            selectionMode='single'
            disallowEmptySelection
            selectedKeys={[range]}
            onSelectionChange={(keys) =>
              setRange(keys.has('today') ? 'today' : 'week')
            }
          >
            <Toggle id='today'>Today</Toggle>
            <Toggle id='week'>This week</Toggle>
          </ToggleGroup>
        ),
      }}
      emptyState='No orders in this range'
    />
  );
};
OrdersInRange.displayName = 'OrdersInRange';

export default OrdersInRange;
