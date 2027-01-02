import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import {
  ActionMenu,
  Button,
  Cell,
  Chip,
  CollectionPreferences,
  type CollectionPreferencesValue,
  Column,
  EditableCell,
  Header,
  MenuItem,
  Pagination,
  PropertyFilter,
  type PropertyFilterProperty,
  Row,
  showToast,
  Table,
  TableBody,
  TableHeader,
  TextField,
  useCollection,
} from '@skonkwerks/patina';

const statuses = {
  open: { label: 'Open', tone: 'info' },
  shipped: { label: 'Shipped', tone: 'success' },
  delayed: { label: 'Delayed', tone: 'warning' },
  returned: { label: 'Returned', tone: 'error' },
} as const;

type Status = keyof typeof statuses;

type Order = {
  id: string;
  customer: string;
  status: Status;
  placed: string;
  total: number;
  note: string;
};

const customers = [
  'Northwind',
  'Contoso',
  'Fabrikam',
  'Adventure Works',
  'Litware',
];
const notes = [
  'Deliver to the loading dock behind the main building, before noon.',
  'Gift wrapping requested for two of the five items in this order.',
  'The customer asked for a call when the courier is on the way.',
];
const states: readonly Status[] = ['open', 'shipped', 'delayed', 'returned'];

const initialOrders = Array.from({ length: 24 }, (_, index): Order => ({
  id: `A-${String(1041 + index)}`,
  customer: customers[(index * 3) % customers.length] ?? '',
  status: states[(index * 5 + (index % 3)) % states.length] ?? 'open',
  placed: `2026-12-${String(28 - index).padStart(2, '0')}`,
  total: 60 + ((index * 137) % 480),
  note: notes[index % notes.length] ?? '',
}));

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const properties: PropertyFilterProperty<keyof Order>[] = [
  { key: 'customer', label: 'Customer', type: 'text' },
  {
    key: 'status',
    label: 'Status',
    type: 'enum',
    options: states.map((value) => ({ value, label: statuses[value].label })),
  },
  { key: 'placed', label: 'Placed', type: 'date' },
  {
    key: 'total',
    label: 'Total',
    type: 'number',
    formatValue: (value) => dollars.format(value),
  },
];

const OrdersWithEverything = () => {
  const [orders, setOrders] = useState<readonly Order[]>(initialOrders);
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['A-1043', 'A-1045']),
  );
  const [preferences, setPreferences] = useState<CollectionPreferencesValue>({
    pageSize: 10,
    allowsWrapping: false,
    isStriped: true,
    isCompact: false,
    hasStripedColumns: false,
    stickyColumns: { first: 1, last: 1 },
  });
  const { pageSize = 5, ...look } = preferences;
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    propertyFiltering: { properties },
    sorting: {
      defaultSortDescriptor: { column: 'placed', direction: 'descending' },
    },
    pagination: { pageSize },
  });
  const selectedCount = selected === 'all' ? orders.length : selected.size;
  return (
    <div className='flex w-full min-w-0 flex-col gap-4'>
      <Header
        variant='section'
        title='Orders'
        description='Press the gear icon to change table options.'
        count={`(${String(selectedCount)}/${String(orders.length)})`}
        actions={
          <Button
            disabledReason={selectedCount === 0 ? 'Select an order' : undefined}
            onPress={() =>
              showToast({
                title: `Orders exported: ${String(selectedCount)}`,
              })
            }
          >
            Export
          </Button>
        }
      />
      <Table
        aria-label='Orders'
        {...collection.tableProps}
        {...look}
        allowsColumnResizing
        hasStickyHeader
        maxHeight={400}
        selectionMode='multiple'
        selectedKeys={selected}
        onSelectionChange={setSelected}
        filter={
          <PropertyFilter
            label='Filter orders'
            placeholder='Customer, status, date or total'
            {...collection.propertyFilterProps}
          />
        }
        pagination={
          <Pagination
            aria-label='Order pages'
            {...collection.paginationProps}
          />
        }
        preferences={
          <CollectionPreferences
            aria-label='Order table preferences'
            preferences={preferences}
            onConfirm={setPreferences}
            pageSizeOptions={[5, 10, 20]}
          />
        }
      >
        <TableHeader>
          <Column id='id' isRowHeader allowsSorting defaultWidth={120}>
            Order
          </Column>
          <Column id='customer' allowsSorting defaultWidth={170}>
            Customer
          </Column>
          <Column id='status' allowsSorting defaultWidth={130}>
            Status
          </Column>
          <Column id='placed' allowsSorting defaultWidth={130}>
            Placed
          </Column>
          <Column id='total' align='end' allowsSorting defaultWidth={120}>
            Total
          </Column>
          <Column id='note' defaultWidth={280}>
            Note
          </Column>
          <Column id='actions' defaultWidth={120}>
            Actions
          </Column>
        </TableHeader>
        <TableBody items={collection.items}>
          {(order) => (
            <Row id={order.id}>
              <Cell>{order.id}</Cell>
              <EditableCell
                aria-label={`Customer of order ${order.id}`}
                value={order.customer}
                onSave={(customer) =>
                  setOrders(
                    orders.map((each) =>
                      each.id === order.id ? { ...each, customer } : each,
                    ),
                  )
                }
                renderField={(field) => <TextField {...field} isRequired />}
              >
                {order.customer}
              </EditableCell>
              <Cell>
                <Chip tone={statuses[order.status].tone}>
                  {statuses[order.status].label}
                </Chip>
              </Cell>
              <Cell>{order.placed}</Cell>
              <Cell align='end'>{dollars.format(order.total)}</Cell>
              <Cell>{order.note}</Cell>
              <Cell>
                <ActionMenu
                  aria-label={`Actions for ${order.id}`}
                  size='sm'
                  onAction={(action) =>
                    showToast({ title: `${order.id}: ${String(action)}` })
                  }
                >
                  <MenuItem id='edit'>Edit</MenuItem>
                  <MenuItem id='duplicate'>Duplicate</MenuItem>
                </ActionMenu>
              </Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
OrdersWithEverything.displayName = 'OrdersWithEverything';

export default OrdersWithEverything;
