import { useState, useSyncExternalStore } from 'react';

import {
  Cell,
  Column,
  parsePropertyFilterQuery,
  PropertyFilter,
  type PropertyFilterProperty,
  type PropertyFilterQuery,
  Row,
  Table,
  TableBody,
  TableHeader,
  useCollection,
} from '@skonkwerks/patina';

const orders = [
  {
    id: 'A-1041',
    customer: 'Northwind',
    status: 'open',
    placed: '2026-12-02',
    total: 120,
  },
  {
    id: 'A-1042',
    customer: 'Contoso',
    status: 'shipped',
    placed: '2026-12-05',
    total: 86,
  },
  {
    id: 'A-1043',
    customer: 'Fabrikam',
    status: 'returned',
    placed: '2026-11-18',
    total: 240,
  },
  {
    id: 'A-1044',
    customer: 'Contoso',
    status: 'open',
    placed: '2026-12-11',
    total: 64,
  },
];

type Order = (typeof orders)[number];

const properties: PropertyFilterProperty<keyof Order>[] = [
  { key: 'customer', label: 'Customer', type: 'text' },
  {
    key: 'status',
    label: 'Status',
    type: 'enum',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'shipped', label: 'Shipped' },
      { value: 'returned', label: 'Returned' },
    ],
  },
  { key: 'placed', label: 'Placed', type: 'date' },
  {
    key: 'total',
    label: 'Total',
    type: 'number',
    formatValue: (value) => `$${String(value)}`,
  },
];

const STORAGE_KEY = 'orders.filters';

/** The stored text, and nothing on a server, which has no storage. Only this component changes it. */
const useStored = () =>
  useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(STORAGE_KEY),
    () => null,
  );

const SavedFilters = () => {
  const stored = useStored();
  const [changed, setChanged] = useState<PropertyFilterQuery | null>(null);
  const query = changed ?? parsePropertyFilterQuery(stored, properties);
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    propertyFiltering: {
      properties,
      query,
      onQueryChange: (next) => {
        setChanged(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      },
    },
  });
  return (
    <Table
      aria-label='Orders'
      {...collection.tableProps}
      filter={
        <PropertyFilter
          label='Filter orders'
          placeholder='Customer, status or total'
          {...collection.propertyFilterProps}
        />
      }
    >
      <TableHeader>
        <Column id='id' isRowHeader>
          Order
        </Column>
        <Column id='customer'>Customer</Column>
        <Column id='status'>Status</Column>
        <Column id='placed'>Placed</Column>
        <Column id='total' align='end'>
          Total
        </Column>
      </TableHeader>
      <TableBody items={collection.items}>
        {(order) => (
          <Row id={order.id}>
            <Cell>{order.id}</Cell>
            <Cell>{order.customer}</Cell>
            <Cell>{order.status}</Cell>
            <Cell>{order.placed}</Cell>
            <Cell align='end'>${order.total}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
SavedFilters.displayName = 'SavedFilters';

export default SavedFilters;
