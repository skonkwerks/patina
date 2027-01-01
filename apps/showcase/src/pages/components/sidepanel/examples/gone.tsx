import { useState } from 'react';

import {
  Button,
  useCloseSidePanelWhenGone,
  useSidePanel,
} from '@skonkwerks/patina';

const initialOrders = [
  { id: 'A-1041', customer: 'Northwind' },
  { id: 'A-1042', customer: 'Contoso' },
];

const OrderList = () => {
  // An application reads the orders from its server. They are `undefined` while loading.
  const [orders, setOrders] = useState<typeof initialOrders | undefined>(
    initialOrders,
  );
  const panel = useSidePanel<string>();
  const shown = orders?.find(({ id }) => id === panel.surface);
  useCloseSidePanelWhenGone(panel, orders !== undefined && !shown);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='flex flex-wrap gap-2'>
        {orders?.map(({ id }) => (
          <Button
            key={id}
            aria-expanded={panel.surface === id}
            aria-controls={panel.panelId}
            onPress={(event) =>
              panel.toggle(id, { title: id, trigger: event.target })
            }
          >
            {id}
          </Button>
        ))}
      </div>
      <Button
        size='sm'
        onPress={() =>
          setOrders((current) => current?.filter(({ id }) => id !== 'A-1042'))
        }
      >
        Simulate deleting A-1042 elsewhere
      </Button>
      {panel.render(shown && <p>Customer: {shown.customer}</p>)}
    </div>
  );
};
OrderList.displayName = 'OrderList';

export default OrderList;
