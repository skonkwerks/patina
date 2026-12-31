import {
  Button,
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextFilter,
  useCollection,
} from '@skonkwerks/patina';

const orders = [
  { id: 'A-1041', customer: 'Northwind', total: 120 },
  { id: 'A-1042', customer: 'Contoso', total: 86 },
  { id: 'A-1043', customer: 'Fabrikam', total: 240 },
  { id: 'A-1044', customer: 'Adventure Works', total: 64 },
  { id: 'A-1045', customer: 'Litware', total: 310 },
];

const SearchedOrders = () => {
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
    filtering: { fields: ['customer'] },
  });
  return (
    <Table
      aria-label='Orders'
      {...collection.tableProps}
      emptyState={
        collection.matchCount === 0
          ? {
              title: 'No customer found',
              actions: (
                <Button onPress={collection.clearSearch}>
                  Show all orders
                </Button>
              ),
            }
          : collection.tableProps.emptyState
      }
      filter={<TextFilter label='Find orders' {...collection.filterProps} />}
    >
      <TableHeader>
        <Column id='id' isRowHeader allowsSorting>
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
SearchedOrders.displayName = 'SearchedOrders';

export default SearchedOrders;
