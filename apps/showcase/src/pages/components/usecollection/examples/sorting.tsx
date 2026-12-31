import {
  Cell,
  Column,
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

const SortedOrders = () => {
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    sorting: {
      defaultSortDescriptor: { column: 'total', direction: 'descending' },
      compare: (a, b, column) =>
        column === 'total'
          ? a.total - b.total
          : a.customer.localeCompare(b.customer),
    },
  });
  return (
    <Table aria-label='Orders' {...collection.tableProps}>
      <TableHeader>
        <Column id='id' isRowHeader>
          Order
        </Column>
        <Column id='customer' allowsSorting>
          Customer
        </Column>
        <Column id='total' align='end' allowsSorting>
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
SortedOrders.displayName = 'SortedOrders';

export default SortedOrders;
