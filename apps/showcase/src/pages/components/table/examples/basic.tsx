import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

const invoices = [
  { id: 'INV-12', customer: 'Contoso', total: '$1,250.00' },
  { id: 'INV-13', customer: 'Fabrikam', total: '$480.00' },
  { id: 'INV-14', customer: 'Northwind', total: '$2,100.00' },
];

const InvoiceTable = () => (
  <Table aria-label='Invoices' emptyState={{ title: 'No invoices' }}>
    <TableHeader>
      <Column isRowHeader>Invoice</Column>
      <Column>Customer</Column>
      <Column align='end'>Total</Column>
    </TableHeader>
    <TableBody items={invoices}>
      {({ id, customer, total }) => (
        <Row id={id}>
          <Cell>{id}</Cell>
          <Cell>{customer}</Cell>
          <Cell align='end'>{total}</Cell>
        </Row>
      )}
    </TableBody>
  </Table>
);
InvoiceTable.displayName = 'InvoiceTable';

export default InvoiceTable;
