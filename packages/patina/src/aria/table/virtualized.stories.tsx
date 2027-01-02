import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Collection, type Key } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { TextField } from '../textfield/index.js';
import {
  Cell,
  Column,
  EditableCell,
  Row,
  Table,
  TableBody,
  TableHeader,
  type TableProps,
} from './index.js';

type Order = { id: string; customer: string; note: string; total: number };

const orders: readonly Order[] = Array.from({ length: 1000 }, (_, index) => ({
  id: `A-${String(1001 + index)}`,
  customer: ['Northwind', 'Contoso', 'Fabrikam'][index % 3] ?? '',
  note:
    index % 4 === 1
      ? 'Leave the parcel with the harbor office and call before the delivery'
      : 'None',
  total: 80 + ((index * 173) % 900),
}));

type OrderTableProps = Pick<
  TableProps,
  | 'allowsWrapping'
  | 'hasStripedColumns'
  | 'isCompact'
  | 'isStriped'
  | 'selectionMode'
  | 'stickyColumns'
> & { items?: readonly Order[] };

const OrderTable = ({ items = orders, ...props }: OrderTableProps) => (
  <div className='w-[640px]'>
    <Table
      hasStickyHeader
      maxHeight={400}
      {...props}
      allowsColumnResizing
      isVirtualized
      aria-label='Orders'
      emptyState={{ title: 'No orders' }}
    >
      <TableHeader>
        <Column id='id' isRowHeader width={120}>
          Order
        </Column>
        <Column id='customer' defaultWidth={200}>
          Customer
        </Column>
        <Column id='note' defaultWidth={200}>
          Note
        </Column>
        <Column id='city' defaultWidth={200}>
          City
        </Column>
        <Column id='total' align='end' width={120}>
          Total
        </Column>
      </TableHeader>
      <TableBody items={items}>
        {({ id, customer, note, total }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <EditableCell
              aria-label={`Customer of order ${id}`}
              value={customer}
              onSave={() => undefined}
              renderField={(field) => <TextField {...field} />}
            >
              {customer}
            </EditableCell>
            <Cell>{note}</Cell>
            <Cell>Seattle</Cell>
            <Cell align='end'>{total}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  </div>
);

const meta = {
  title: 'Aria/Table/Virtualized',
  component: OrderTable,
} satisfies Meta<typeof OrderTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The rows drawn, the header's left out. */
const drawnRows = (table: HTMLElement) =>
  within(table).getAllByRole('row').slice(1);

/** The box of an element, from the table's own. */
const placeIn = (table: HTMLElement, element: HTMLElement) => {
  const outer = table.getBoundingClientRect();
  const inner = element.getBoundingClientRect();
  return {
    top: Math.round(inner.top - outer.top),
    start: Math.round(inner.left - outer.left),
    end: Math.round(outer.right - inner.right),
    bottom: Math.round(outer.bottom - inner.bottom),
  };
};

/** Only the rows in view are drawn, and the header stays over them. */
export const DrawsRowsInView: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Orders' });
    await waitFor(() => expect(drawnRows(table).length).toBeGreaterThan(5));
    await expect(drawnRows(table).length).toBeLessThan(30);
    await expect(table).toHaveAttribute('aria-rowcount', '1001');
    table.scrollTop = table.scrollHeight;
    await waitFor(() =>
      expect(within(table).getByText('A-2000')).toBeVisible(),
    );
    await expect(drawnRows(table).length).toBeLessThan(30);
    await expect(
      placeIn(
        table,
        within(table).getByRole('columnheader', { name: /^Order/u }),
      ).top,
    ).toBe(0);
  },
};

/** The sticky columns keep their places on both sides while the others scroll. */
export const StickyOnBothSides: Story = {
  args: {
    stickyColumns: { first: 1, last: 1 },
    isStriped: true,
    selectionMode: 'multiple',
  },
  play: async ({ canvas, userEvent }) => {
    const table = canvas.getByRole('grid', { name: 'Orders' });
    await waitFor(() => expect(drawnRows(table).length).toBeGreaterThan(5));
    const cell = (text: string) => within(table).getByText(text);
    const heading = (name: RegExp) =>
      within(table).getByRole('columnheader', { name });
    await userEvent.click(cell('A-1002'));
    for (const scrollLeft of [0, 100, table.scrollWidth]) {
      table.scrollLeft = scrollLeft;
      await waitFor(() => expect(placeIn(table, cell('80')).end).toBe(0));
      await expect(placeIn(table, cell('A-1001')).start).toBe(48);
      await expect(placeIn(table, heading(/^Order/u)).start).toBe(48);
      await expect(placeIn(table, heading(/^Total/u)).end).toBe(0);
    }
    // Every other row is striped, and its sticky cells with it.
    const fill = (text: string) =>
      getComputedStyle(cell(text)).getPropertyValue('--patina-row-fill');
    await expect(fill('A-1004')).not.toBe(fill('A-1003'));
    await expect(fill('A-1003')).toBe(fill('A-1001'));
    // The selected row's bar stays with the first column.
    table.scrollLeft = 100;
    const selection = within(
      within(table).getByRole('row', { name: 'A-1002' }),
    ).getAllByRole('gridcell')[0];
    await expect(
      selection && getComputedStyle(selection, '::before').width,
    ).toBe('2px');
  },
};

/** The keyboard brings a row and a cell clear of the header and the sticky columns. */
export const Keyboard: Story = {
  args: { stickyColumns: { first: 1, last: 1 } },
  play: async ({ canvas, userEvent }) => {
    const table = canvas.getByRole('grid', { name: 'Orders' });
    await waitFor(() => expect(drawnRows(table).length).toBeGreaterThan(5));
    await userEvent.click(within(table).getByText('A-1001'));
    await userEvent.keyboard('{ArrowDown>12/}');
    await waitFor(() =>
      expect(within(table).getByText('A-1013')).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowUp>10/}');
    await waitFor(() =>
      expect(within(table).getByText('A-1003')).toHaveFocus(),
    );
    const header = within(table).getAllByRole('row')[0];
    await expect(
      placeIn(table, within(table).getByText('A-1003')).top,
    ).toBeGreaterThanOrEqual(header?.offsetHeight ?? 0);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await waitFor(() =>
      expect(document.activeElement).toHaveTextContent('Seattle'),
    );
    const focused = document.activeElement;
    await expect(focused).toBeInstanceOf(HTMLElement);
    if (focused instanceof HTMLElement) {
      await expect(placeIn(table, focused).start).toBeGreaterThanOrEqual(120);
      await expect(placeIn(table, focused).end).toBeGreaterThanOrEqual(120);
    }
  },
};

/** A row is as tall as its content, and the next one starts where it ends. */
export const RowHeights: Story = {
  args: { allowsWrapping: true, hasStripedColumns: true, isCompact: true },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Orders' });
    await waitFor(() => {
      const rows = drawnRows(table).map((row) => row.getBoundingClientRect());
      void expect(rows[1]?.height).toBeGreaterThan(60);
      void expect(rows[0]?.height).toBe(33);
      for (const [index, row] of rows.entries()) {
        const next = rows[index + 1];
        if (next !== undefined) {
          void expect(Math.abs(next.top - row.bottom)).toBeLessThan(1);
        }
      }
    });
  },
};

/** The header and the empty state alone, no taller than they are. */
export const Empty: Story = {
  args: { items: [] },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Orders' });
    await expect(canvas.getByText('No orders')).toBeVisible();
    await waitFor(() =>
      expect(table.getBoundingClientRect().height).toBeLessThan(200),
    );
  },
};

const regions = Array.from({ length: 300 }, (_, index) => ({
  id: `R-${String(index + 1)}`,
  places: [`R-${String(index + 1)} North`, `R-${String(index + 1)} South`],
}));

const RegionTable = () => {
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(() => new Set());
  return (
    <Table
      isVirtualized
      hasStickyHeader
      maxHeight={400}
      isStriped
      aria-label='Regions'
      emptyState={{ title: 'No regions' }}
      treeColumn='name'
      expandedKeys={expandedKeys}
      onExpandedChange={setExpandedKeys}
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          Region
        </Column>
        <Column>Country</Column>
      </TableHeader>
      <TableBody items={regions}>
        {({ id, places }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <Cell>Canada</Cell>
            <Collection>
              {places.map((place) => (
                <Row key={place} id={place}>
                  <Cell>{place}</Cell>
                  <Cell>Canada</Cell>
                </Row>
              ))}
            </Collection>
          </Row>
        )}
      </TableBody>
    </Table>
  );
};

/** Rows under an expanded row take their places, and the stripes follow them. */
export const ExpandableRows: Story = {
  render: () => <RegionTable />,
  play: async ({ canvas, userEvent }) => {
    const table = canvas.getByRole('treegrid', { name: 'Regions' });
    await waitFor(() => expect(drawnRows(table).length).toBeGreaterThan(5));
    await userEvent.click(
      within(table).getByRole('button', { name: 'Expand R-1' }),
    );
    await waitFor(() => expect(drawnRows(table)[2]).toHaveTextContent('South'));
    const fills = drawnRows(table)
      .slice(0, 5)
      .map((row) => getComputedStyle(row).backgroundColor);
    await expect(fills[1]).not.toBe(fills[0]);
    await expect(fills[2]).toBe(fills[0]);
    await expect(fills[3]).toBe(fills[1]);
  },
};

/** Where the columns leave room, the header and the rows still fill the table. */
export const NarrowColumns: Story = {
  render: () => (
    <Table
      isVirtualized
      aria-label='Codes'
      emptyState={{ title: 'No codes' }}
      hasStickyHeader
      maxHeight={300}
    >
      <TableHeader>
        <Column isRowHeader width={120}>
          Code
        </Column>
      </TableHeader>
      <TableBody items={orders}>
        {({ id }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('grid', { name: 'Codes' });
    await waitFor(() => expect(drawnRows(table).length).toBeGreaterThan(5));
    const row = drawnRows(table)[0];
    await expect(row?.offsetWidth).toBe(table.clientWidth);
    await expect(within(table).getAllByRole('rowgroup')[0]?.offsetWidth).toBe(
      table.clientWidth,
    );
  },
};
