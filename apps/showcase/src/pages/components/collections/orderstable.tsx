import { useState } from 'react';

import {
  Cell,
  Chip,
  CollectionPreferences,
  type CollectionPreferencesValue,
  Column,
  Pagination,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextFilter,
  useCollection,
} from '@skonkwerks/patina';

import { orders } from './data.js';
import { day, money, statusTones } from './format.js';

/** Every order, searched, sorted and paged in the browser, drawn as its saved preferences say. */
const C = () => {
  const [preferences, setPreferences] = useState<CollectionPreferencesValue>({
    pageSize: 10,
    allowsWrapping: false,
    isStriped: false,
    isCompact: false,
  });
  const collection = useCollection(orders, {
    emptyState: {
      title: 'No orders yet',
      description: 'Orders appear here once the first one is placed.',
    },
    sorting: {
      defaultSortDescriptor: { column: 'placed', direction: 'descending' },
    },
    pagination: { pageSize: preferences.pageSize ?? 10 },
  });
  return (
    <div className='w-full'>
      <Table
        aria-label='Orders'
        {...collection.tableProps}
        isStriped={preferences.isStriped}
        isCompact={preferences.isCompact}
        allowsWrapping={preferences.allowsWrapping}
        filter={
          <TextFilter
            label='Find orders'
            placeholder='Contoso'
            {...collection.filterProps}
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
            preferences={preferences}
            onConfirm={setPreferences}
            pageSizeOptions={[10, 20, 50]}
          />
        }
      >
        <TableHeader>
          <Column id='id' isRowHeader allowsSorting>
            Order
          </Column>
          <Column id='customer' allowsSorting>
            Customer
          </Column>
          <Column id='status' allowsSorting>
            Status
          </Column>
          <Column id='placed' allowsSorting>
            Placed
          </Column>
          <Column id='total' allowsSorting align='end'>
            Total
          </Column>
        </TableHeader>
        <TableBody items={collection.items}>
          {(order) => (
            <Row id={order.id}>
              <Cell>{order.id}</Cell>
              <Cell>{order.customer}</Cell>
              <Cell>
                <Chip tone={statusTones[order.status]}>{order.status}</Chip>
              </Cell>
              <Cell>{day.format(new Date(order.placed))}</Cell>
              <Cell align='end'>{money.format(order.total)}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
C.displayName = 'OrdersTable';

export default C;
