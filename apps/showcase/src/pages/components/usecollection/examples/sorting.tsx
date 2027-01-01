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
  { id: 'A-1041', customer: 'Northwind', quantity: 4, price: 30 },
  { id: 'A-1042', customer: 'Contoso', quantity: 2, price: 43 },
  { id: 'A-1043', customer: 'Fabrikam', quantity: 8, price: 30 },
  { id: 'A-1044', customer: 'Adventure Works', quantity: 1, price: 64 },
  { id: 'A-1045', customer: 'Litware', quantity: 5, price: 62 },
];

type Order = (typeof orders)[number];

const totalOf = ({ quantity, price }: Order) => quantity * price;

const SortedOrders = () => {
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    sorting: {
      defaultSortDescriptor: { column: 'total', direction: 'descending' },
      compare: (a, b, column) =>
        column === 'total'
          ? totalOf(a) - totalOf(b)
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
            <Cell align='end'>{totalOf(order)}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
SortedOrders.displayName = 'SortedOrders';

export default SortedOrders;
