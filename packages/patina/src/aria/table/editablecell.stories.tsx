import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, mocked, screen, waitFor, within } from 'storybook/test';

import { announcerCleared } from '../../internal/liveannouncer.testing.js';
import { ListBoxItem } from '../listbox/index.js';
import { Select } from '../select/index.js';
import { TextField } from '../textfield/index.js';
import {
  Cell,
  Column,
  EditableCell,
  type EditableCellProps,
  Row,
  Table,
  TableBody,
  TableHeader,
} from './index.js';

type Order = { id: string; customer: string; status: string; total: string };

const initialOrders: readonly Order[] = [
  { id: 'A-1041', customer: 'Northwind', status: 'Open', total: '120.00' },
  { id: 'A-1042', customer: 'Contoso', status: 'Open', total: '86.00' },
  { id: 'A-1043', customer: 'Fabrikam', status: 'Shipped', total: '240.00' },
];

const statuses = ['Open', 'Shipped', 'Returned'].map((id) => ({ id }));

/** Orders whose customer, status and total are edited in place, and stored by the app once saved. */
const OrderTable = ({
  onSave,
  onRowAction,
  selectionBehavior,
}: {
  /** What saving a customer gives, before the app stores it. */
  onSave: EditableCellProps<string>['onSave'];
  onRowAction?: () => void;
  selectionBehavior?: 'toggle' | 'replace';
}) => {
  const [orders, setOrders] = useState(initialOrders);
  const change = (id: string, next: Partial<Order>) =>
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, ...next } : order)),
    );
  return (
    <div className='w-[40rem]'>
      <Table
        aria-label='Orders'
        emptyState={{ title: 'No orders' }}
        selectionMode='multiple'
        selectionBehavior={selectionBehavior}
        onRowAction={onRowAction}
      >
        <TableHeader>
          <Column isRowHeader>Order</Column>
          <Column width={200}>Customer</Column>
          <Column>Status</Column>
          <Column align='end'>Total</Column>
        </TableHeader>
        <TableBody items={orders}>
          {({ id, customer, status, total }) => (
            <Row id={id}>
              <Cell>{id}</Cell>
              <EditableCell
                aria-label={`Customer of ${id}`}
                value={customer}
                onSave={async (next) => {
                  const error = await onSave(next);
                  if (error === undefined) {
                    change(id, { customer: next });
                  }
                  return error;
                }}
                renderField={(field) => <TextField {...field} isRequired />}
              >
                {customer}
              </EditableCell>
              <EditableCell
                aria-label={`Status of ${id}`}
                value={status}
                onSave={(next) => change(id, { status: next })}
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
              <EditableCell
                align='end'
                aria-label={`Total of ${id}`}
                value={total}
                onSave={(next) => change(id, { total: next })}
                renderField={(field) => <TextField {...field} />}
              >
                ${total}
              </EditableCell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

const meta = {
  title: 'Aria/Table/Editable Cell',
  component: OrderTable,
  args: {
    onSave: fn<EditableCellProps<string>['onSave']>(() => undefined),
    onRowAction: fn(),
  },
} satisfies Meta<typeof OrderTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const editButton = (canvasElement: HTMLElement, name: string) =>
  within(canvasElement).getByRole('button', {
    name: new RegExp(`^${name} `),
  });

const NAME = 'Customer of A-1041';

/**
 * Pressing a cell opens its field over it, with the focus in it. Enter saves, the cell shows the
 * new value, and the focus returns to the cell. The press neither selects the row nor acts on it.
 */
export const SavesWithEnter: Story = {
  play: async ({ args, canvas, userEvent, canvasElement }) => {
    const button = editButton(canvasElement, NAME);
    await userEvent.click(button);
    const field = await screen.findByRole('textbox', { name: NAME });
    await waitFor(() => expect(field).toHaveFocus());
    const dialog = screen.getByRole('dialog', { name: NAME });
    const cell = button.getBoundingClientRect();
    const over = dialog.getBoundingClientRect();
    await expect(Math.abs(over.top - cell.top)).toBeLessThan(16);
    await expect(over.width).toBeGreaterThanOrEqual(cell.width - 20);

    await userEvent.clear(field);
    await userEvent.type(field, 'Adventure Works{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onSave).toHaveBeenCalledWith('Adventure Works');
    await expect(canvas.getByText('Adventure Works')).toBeVisible();
    await waitFor(() => expect(button).toHaveFocus());
    await expect(args.onRowAction).not.toHaveBeenCalled();
    await expect(canvas.getByRole('row', { name: 'A-1041' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    await announcerCleared(document);
  },
};

/**
 * From the keyboard: Enter on the cell opens the field, whose arrow keys and Space are its own, and
 * Escape drops the edit and returns to the cell, where the arrow keys move between cells again.
 */
export const Keyboard: Story = {
  play: async ({ args, canvas, userEvent, canvasElement }) => {
    await userEvent.keyboard('{Tab}{ArrowRight}{ArrowRight}{ArrowRight}');
    const button = editButton(canvasElement, NAME);
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleName(`${NAME} Northwind`);
    await userEvent.keyboard('{Enter}');
    const field = await screen.findByRole('textbox', { name: NAME });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard('{End}{ArrowLeft} x{ArrowDown}{ArrowUp}');
    await expect(field).toHaveFocus();
    await expect(field).toHaveValue('Northwin xd');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button).toHaveFocus());
    await expect(args.onSave).not.toHaveBeenCalled();
    await expect(canvas.getByText('Northwind')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await expect(editButton(canvasElement, 'Customer of A-1042')).toHaveFocus();
    await announcerCleared(document);
  },
};

/** Saving a value that has not changed closes the field and saves nothing. */
export const Unchanged: Story = {
  play: async ({ args, userEvent, canvasElement }) => {
    await userEvent.click(editButton(canvasElement, NAME));
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onSave).not.toHaveBeenCalled();
    await announcerCleared(document);
  },
};

/** A field that is not valid is not saved: it stays open and says why. */
export const InvalidField: Story = {
  play: async ({ args, userEvent, canvasElement }) => {
    await userEvent.click(editButton(canvasElement, NAME));
    const field = await screen.findByRole('textbox', { name: NAME });
    await userEvent.clear(field);
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toBeInvalid());
    await expect(field).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
    await announcerCleared(document);
  },
};

/**
 * While a value is saved, the field stays open and keeps it: Escape does not close it, and typing
 * changes nothing. An error the app gives is displayed, with the value kept, and the same value can
 * be saved again. A rejected promise shows Patina's own words.
 */
export const SaveFails: Story = {
  play: async ({ args, canvas, userEvent, canvasElement }) => {
    mocked(args.onSave)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve('This customer is on hold'), 300);
          }),
      )
      .mockRejectedValueOnce(new Error('Offline'))
      .mockImplementationOnce(() => {
        throw new Error('Broken');
      })
      .mockResolvedValue(undefined);
    await userEvent.click(editButton(canvasElement, NAME));
    const field = await screen.findByRole('textbox', { name: NAME });
    await userEvent.clear(field);
    await userEvent.type(field, 'Litware{Enter}');
    await userEvent.keyboard('{Escape}x{Enter}');
    await expect(field).toHaveValue('Litware');
    await expect(await screen.findByRole('alert')).toHaveTextContent(
      'This customer is on hold',
    );
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(field).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'The change was not saved. Try again.',
      ),
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.onSave).toHaveBeenCalledTimes(3);
    await expect(await screen.findByRole('alert')).toHaveTextContent(
      'The change was not saved. Try again.',
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByText('Litware')).toBeVisible();
    await announcerCleared(document);
  },
};

/**
 * Where a double click acts on a row, one on a word in the field selects the word and leaves the row
 * alone.
 */
export const DoubleClick: Story = {
  args: { selectionBehavior: 'replace' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByText('A-1041'));
    await userEvent.dblClick(canvas.getByText('A-1041'));
    await expect(args.onRowAction).toHaveBeenCalledTimes(1);
    await userEvent.click(editButton(canvasElement, NAME));
    await userEvent.dblClick(
      await screen.findByRole('textbox', { name: NAME }),
    );
    await expect(args.onRowAction).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await announcerCleared(document);
  },
};

/** A press outside the field drops the edit. */
export const PressOutside: Story = {
  play: async ({ args, userEvent, canvasElement }) => {
    await userEvent.click(editButton(canvasElement, NAME));
    const field = await screen.findByRole('textbox', { name: NAME });
    await userEvent.type(field, ' Traders');
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onSave).not.toHaveBeenCalled();
    await announcerCleared(document);
  },
};

/** Any field works: here a select, whose list opens over the popover. */
export const WithSelect: Story = {
  play: async ({ canvas, userEvent, canvasElement }) => {
    await userEvent.click(editButton(canvasElement, 'Status of A-1041'));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(
      within(dialog).getByRole('button', { name: /Status of A-1041/ }),
    );
    await userEvent.click(
      await screen.findByRole('option', { name: 'Returned' }),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByText('Returned')).toBeVisible();
    await announcerCleared(document);
  },
};

/** A cell that cannot be edited says why when it is focused, and opens nothing. */
export const Disabled: Story = {
  play: async ({ userEvent, canvasElement }) => {
    const button = editButton(canvasElement, 'Status of A-1043');
    await userEvent.keyboard(
      '{Tab}{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}',
    );
    await expect(button).toHaveFocus();
    await expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'A shipped order cannot be changed',
    );
    await userEvent.click(button);
    await expect(screen.queryByRole('dialog')).toBeNull();
    await announcerCleared(document);
  },
};
