import { useState } from 'react';

import {
  Cell,
  CollectionPreferences,
  type CollectionPreferencesValue,
  Column,
  Pagination,
  Row,
  Table,
  TableBody,
  TableHeader,
  useCollection,
} from '@skonkwerks/patina';

const orders = [
  { id: 'A-1041', customer: 'Northwind', total: 120 },
  { id: 'A-1042', customer: 'Contoso', total: 86 },
  { id: 'A-1043', customer: 'Fabrikam', total: 240 },
  { id: 'A-1044', customer: 'Adventure Works', total: 64 },
  { id: 'A-1045', customer: 'Litware', total: 310 },
];

const OrdersWithPreferences = () => {
  const [preferences, setPreferences] = useState<CollectionPreferencesValue>({
    pageSize: 3,
    isStriped: false,
    isCompact: false,
  });
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    pagination: { pageSize: preferences.pageSize ?? 3 },
  });
  return (
    <Table
      aria-label='Orders'
      {...collection.tableProps}
      isStriped={preferences.isStriped}
      isCompact={preferences.isCompact}
      pagination={
        <Pagination aria-label='Order pages' {...collection.paginationProps} />
      }
      preferences={
        <CollectionPreferences
          preferences={preferences}
          onConfirm={setPreferences}
          pageSizeOptions={[3, 5]}
        />
      }
    >
      <TableHeader>
        <Column id='id' isRowHeader>
          Order
        </Column>
        <Column id='customer'>Customer</Column>
        <Column id='total' align='end'>
          Total
        </Column>
      </TableHeader>
      <TableBody items={collection.items}>
        {(order) => (
          <Row id={order.id}>
            <Cell>{order.id}</Cell>
            <Cell>{order.customer}</Cell>
            <Cell align='end'>{order.total}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
OrdersWithPreferences.displayName = 'OrdersWithPreferences';

export default OrdersWithPreferences;
