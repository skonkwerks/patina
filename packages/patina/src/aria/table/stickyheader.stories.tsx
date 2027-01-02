import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, waitFor } from 'storybook/test';

import { Pagination } from '../../composites/pagination/index.js';
import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  type TableProps,
} from './index.js';

const orders = Array.from({ length: 40 }, (_, index) => ({
  id: `A-${String(1041 + index)}`,
  customer: index % 2 === 0 ? 'Northwind' : 'Contoso',
}));

const OrderTable = (
  props: Pick<TableProps, 'stickyColumns' | 'selectionMode'> & {
    maxHeight?: number | string;
    pagination?: ReactNode;
  },
) => (
  <Table
    aria-label='Orders'
    emptyState={{ title: 'No orders' }}
    hasStickyHeader
    {...props}
  >
    <TableHeader>
      <Column isRowHeader width={120}>
        Order
      </Column>
      <Column minWidth={300}>Customer</Column>
      <Column minWidth={300}>Carrier</Column>
    </TableHeader>
    <TableBody items={orders}>
      {({ id, customer }) => (
        <Row id={id}>
          <Cell>{id}</Cell>
          <Cell>{customer}</Cell>
          <Cell>Harbor Freight</Cell>
        </Row>
      )}
    </TableBody>
  </Table>
);
OrderTable.displayName = 'OrderTable';

const meta = {
  title: 'Aria/Table/Sticky header',
  component: OrderTable,
} satisfies Meta<typeof OrderTable>;
export default meta;

type Story = StoryObj<typeof meta>;

/** The table's parts: the element that scrolls, and the header in it. */
const partsOf = (table: HTMLElement) => {
  const scroller = table.parentElement;
  const head = table.querySelector('thead');
  if (scroller === null || head === null) {
    throw new Error('The table has no scroller or no header');
  }
  return { scroller, head };
};

const top = (element: Element) => element.getBoundingClientRect().top;

/** The rows scroll under the header, in a table no taller than its maximum. */
export const WithAMaximumHeight: Story = {
  args: { maxHeight: 300 },
  play: async ({ canvas }) => {
    const { scroller, head } = partsOf(canvas.getByRole('grid'));
    await expect(scroller.clientHeight).toBeLessThanOrEqual(300);
    await expect(scroller.scrollHeight).toBeGreaterThan(1000);
    const before = top(head);
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBe(400));
    await expect(top(head)).toBeCloseTo(before, 0);
  },
};

/** A resizable table keeps its columns' widths, and its header. */
export const WithResizableColumns: Story = {
  args: { maxHeight: 300 },
  render: ({ maxHeight }) => (
    <Table
      aria-label='Orders'
      emptyState={{ title: 'No orders' }}
      allowsColumnResizing
      hasStickyHeader
      maxHeight={maxHeight}
    >
      <TableHeader>
        <Column isRowHeader defaultWidth={200}>
          Order
        </Column>
        <Column defaultWidth={300}>Customer</Column>
      </TableHeader>
      <TableBody items={orders}>
        {({ id, customer }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <Cell>{customer}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('grid');
    const { scroller, head } = partsOf(table);
    await waitFor(() => expect(table.offsetWidth).toBe(500));
    const before = top(head);
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBe(400));
    await expect(top(head)).toBeCloseTo(before, 0);
  },
};

/** Without a maximum, the table is as tall as its container at most. */
export const InAContainer: Story = {
  decorators: [
    (Story) => (
      <div style={{ height: 260 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const { scroller } = partsOf(canvas.getByRole('grid'));
    await expect(scroller.clientHeight).toBeLessThanOrEqual(260);
    await expect(scroller.clientHeight).toBeGreaterThan(200);
  },
};

/** Selecting a page scrolls the table back to its first row. */
export const WithPages: Story = {
  args: {
    maxHeight: 300,
    pagination: <Pagination aria-label='Order pages' pageCount={3} />,
  },
  play: async ({ canvas, userEvent }) => {
    const { scroller } = partsOf(canvas.getByRole('grid'));
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBe(400));
    await userEvent.click(canvas.getByRole('button', { name: 'Page 2' }));
    await waitFor(() => expect(scroller.scrollTop).toBe(0));
  },
};

/** A row the keyboard reaches going up stands under the header, not behind it. */
export const WithTheKeyboard: Story = {
  args: {
    maxHeight: 300,
    selectionMode: 'multiple',
    stickyColumns: { first: 1 },
  },
  play: async ({ canvas, userEvent }) => {
    const { scroller, head } = partsOf(canvas.getByRole('grid'));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown>20/}');
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(200));
    const scrolled = scroller.scrollTop;
    await userEvent.keyboard('{ArrowUp>14/}');
    await waitFor(() => expect(scroller.scrollTop).toBeLessThan(scrolled));
    const focused = document.activeElement;
    await expect(focused).toHaveAttribute('role', 'row');
    await waitFor(() =>
      expect(
        (focused ? top(focused) : 0) - head.getBoundingClientRect().bottom,
      ).toBeGreaterThanOrEqual(-1),
    );
  },
};
