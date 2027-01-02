'use client';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

/**
 * A table for a server component to render. Its rows are written here, in a client component: React
 * sends a large page from the server in pieces, and React Aria leaves out of the HTML the rows and
 * cells that come in a later one.
 */
export const Orders = () => (
  <Table aria-label='Orders' emptyState={{ title: 'No orders' }}>
    <TableHeader>
      <Column isRowHeader>Order</Column>
      <Column>Customer</Column>
    </TableHeader>
    <TableBody>
      <Row id='A-1041'>
        <Cell>A-1041</Cell>
        <Cell>Northwind</Cell>
      </Row>
    </TableBody>
  </Table>
);
Orders.displayName = 'Orders';
