import { useState } from 'react';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

const customers = [
  { id: 'contoso', name: 'Contoso', orders: 12 },
  { id: 'fabrikam', name: 'Fabrikam', orders: 31 },
  { id: 'northwind', name: 'Northwind', orders: 8 },
];

const CustomerTable = () => {
  const [isDescending, setIsDescending] = useState(true);
  const sorted = [...customers].sort((a, b) =>
    isDescending ? b.orders - a.orders : a.orders - b.orders,
  );
  return (
    <Table
      aria-label='Customers'
      selectionMode='multiple'
      emptyState={{ title: 'No customers' }}
      sortDescriptor={{
        column: 'orders',
        direction: isDescending ? 'descending' : 'ascending',
      }}
      onSortChange={({ direction }) =>
        setIsDescending(direction === 'descending')
      }
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          Customer
        </Column>
        <Column id='orders' align='end' allowsSorting>
          Orders
        </Column>
      </TableHeader>
      <TableBody items={sorted}>
        {({ id, name, orders }) => (
          <Row id={id}>
            <Cell>{name}</Cell>
            <Cell align='end'>{orders}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
CustomerTable.displayName = 'CustomerTable';

export default CustomerTable;
