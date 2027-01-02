import { useState } from 'react';

import {
  Cell,
  Column,
  Row,
  Switch,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

const customers = ['Northwind', 'Contoso', 'Fabrikam', 'Litware'];

const invoices = Array.from({ length: 60 }, (_, index) => ({
  id: `INV-${String(2001 + index)}`,
  customer: customers[index % customers.length] ?? '',
  due: `2027-${String((index % 12) + 1).padStart(2, '0')}-15`,
  total: 80 + ((index * 173) % 900),
}));

const InvoiceTable = () => {
  const [hasStickyHeader, setHasStickyHeader] = useState(true);
  return (
    <div className='flex w-full flex-col gap-4'>
      <Switch isSelected={hasStickyHeader} onChange={setHasStickyHeader}>
        Sticky header
      </Switch>
      <Table
        aria-label='Invoices'
        emptyState={{ title: 'No invoices' }}
        hasStickyHeader={hasStickyHeader}
        maxHeight={hasStickyHeader ? 360 : undefined}
      >
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
          <Column>Customer</Column>
          <Column>Due</Column>
          <Column align='end'>Total</Column>
        </TableHeader>
        <TableBody items={invoices}>
          {({ id, customer, due, total }) => (
            <Row id={id}>
              <Cell>{id}</Cell>
              <Cell>{customer}</Cell>
              <Cell>{due}</Cell>
              <Cell align='end'>${total}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
InvoiceTable.displayName = 'InvoiceTable';

export default InvoiceTable;
