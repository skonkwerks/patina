import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextFilter,
  useCollection,
} from '@skonkwerks/patina';

const customers = ['Northwind', 'Contoso', 'Fabrikam', 'Litware'];
const cities = ['Seattle', 'Portland', 'Boston', 'Albany', 'Denver'];

const orders = Array.from({ length: 10_000 }, (_, index) => ({
  id: `A-${String(10_001 + index)}`,
  customer: customers[index % customers.length] ?? '',
  city: cities[index % cities.length] ?? '',
  items: 1 + ((index * 7) % 24),
  total: 80 + ((index * 173) % 900),
}));

const OrderTable = () => {
  const collection = useCollection(orders, {
    emptyState: { title: 'No orders' },
  });
  return (
    <Table
      aria-label='Orders'
      {...collection.tableProps}
      isVirtualized
      hasStickyHeader
      maxHeight={420}
      selectionMode='multiple'
      filter={<TextFilter label='Find orders' {...collection.filterProps} />}
    >
      <TableHeader>
        <Column id='id' isRowHeader allowsSorting width={140}>
          Order
        </Column>
        <Column id='customer' allowsSorting width='2fr'>
          Customer
        </Column>
        <Column id='city' allowsSorting width='2fr'>
          City
        </Column>
        <Column id='items' align='end' allowsSorting>
          Items
        </Column>
        <Column id='total' align='end' allowsSorting>
          Total
        </Column>
      </TableHeader>
      <TableBody items={collection.items}>
        {({ id, customer, city, items, total }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <Cell>{customer}</Cell>
            <Cell>{city}</Cell>
            <Cell align='end'>{items}</Cell>
            <Cell align='end'>${total}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
OrderTable.displayName = 'OrderTable';

export default OrderTable;
