import { useState } from 'react';

import {
  Cell,
  Column,
  EditableCell,
  ListBoxItem,
  Row,
  Select,
  Table,
  TableBody,
  TableHeader,
  TextField,
} from '@skonkwerks/patina';

type Order = { id: string; customer: string; status: string };

const statuses = ['Open', 'Shipped', 'Returned'].map((id) => ({ id }));

/** Stands in for a request to a server, which refuses a name that is too long. */
const sendToServer = (customer: string) =>
  new Promise<string | undefined>((resolve) => {
    setTimeout(
      () =>
        resolve(
          customer.length > 20 ? 'Enter at most 20 characters' : undefined,
        ),
      800,
    );
  });

const EditableOrders = () => {
  const [orders, setOrders] = useState<readonly Order[]>([
    { id: 'A-1041', customer: 'Northwind', status: 'Open' },
    { id: 'A-1042', customer: 'Contoso', status: 'Open' },
    { id: 'A-1043', customer: 'Fabrikam', status: 'Shipped' },
  ]);
  const update = (id: string, change: Partial<Order>) =>
    setOrders((current) =>
      current.map((order) =>
        order.id === id ? { ...order, ...change } : order,
      ),
    );
  return (
    <Table aria-label='Editable orders' emptyState={{ title: 'No orders' }}>
      <TableHeader>
        <Column isRowHeader>Order</Column>
        <Column>Customer</Column>
        <Column>Status</Column>
      </TableHeader>
      <TableBody items={orders}>
        {({ id, customer, status }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <EditableCell
              aria-label={`Customer of order ${id}`}
              value={customer}
              onSave={async (next) => {
                const error = await sendToServer(next);
                if (error === undefined) {
                  update(id, { customer: next });
                }
                return error;
              }}
              renderField={(field) => <TextField {...field} isRequired />}
            >
              {customer}
            </EditableCell>
            <EditableCell
              aria-label={`Status of order ${id}`}
              value={status}
              onSave={(next) => update(id, { status: next })}
              renderField={({ onChange, ...field }) => (
                <Select
                  {...field}
                  items={statuses}
                  onChange={(key) => onChange(String(key))}
                >
                  {(option) => <ListBoxItem>{option.id}</ListBoxItem>}
                </Select>
              )}
              disabledReason={
                status === 'Shipped'
                  ? 'A shipped order cannot be changed'
                  : undefined
              }
            >
              {status}
            </EditableCell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};
EditableOrders.displayName = 'EditableOrders';

export default EditableOrders;
