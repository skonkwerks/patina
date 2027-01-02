import { useSyncExternalStore } from 'react';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

const orders = [
  { id: 'A-1041', customer: 'Northwind', note: 'Deliver to the loading dock.' },
  { id: 'A-1042', customer: 'Contoso', note: 'Call before delivery.' },
  { id: 'A-1043', customer: 'Fabrikam', note: 'Gift wrapping requested.' },
];

const STORAGE_KEY = 'shop.orders.widths';

/** The stored widths, without any value that is not a number of pixels. */
const readWidths = (): ReadonlyMap<string, number> => {
  const widths = new Map<string, number>();
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null',
    );
    if (typeof stored === 'object' && stored !== null) {
      for (const [id, width] of Object.entries(stored)) {
        if (typeof width === 'number') {
          widths.set(id, width);
        }
      }
    }
  } catch {
    // The stored text is not JSON: the columns keep their default widths.
  }
  return widths;
};

/** Whether the browser's storage can be read: not on a server, nor while its HTML is hydrated. */
const useHasStorage = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

const ResizableOrders = () => {
  const hasStorage = useHasStorage();
  const savedWidths: ReadonlyMap<string, number> = hasStorage
    ? readWidths()
    : new Map();
  return (
    <Table
      // A column reads its default width when it mounts.
      key={hasStorage ? 'stored' : 'default'}
      aria-label='Resizable orders'
      emptyState={{ title: 'No orders' }}
      allowsColumnResizing
      onResizeEnd={(widths) =>
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(Object.fromEntries(widths)),
        )
      }
    >
      <TableHeader>
        <Column
          id='order'
          isRowHeader
          defaultWidth={savedWidths.get('order') ?? 140}
        >
          Order
        </Column>
        <Column
          id='customer'
          defaultWidth={savedWidths.get('customer') ?? 200}
          maxWidth={400}
        >
          Customer
        </Column>
        <Column id='note' defaultWidth={savedWidths.get('note')} minWidth={160}>
          Note
        </Column>
      </TableHeader>
      <TableBody items={orders}>
        {({ id, customer, note }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <Cell>{customer}</Cell>
            <Cell>{note}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
ResizableOrders.displayName = 'ResizableOrders';

export default ResizableOrders;
