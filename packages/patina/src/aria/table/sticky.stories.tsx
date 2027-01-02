import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

import {
  paintedColor,
  surfaceBehind,
} from '../../internal/contrast.testing.js';
import { Button } from '../button/index.js';
import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  type TableProps,
} from './index.js';

const orders = [
  { id: 'A-1041', customer: 'Northwind Traders', city: 'Seattle' },
  { id: 'A-1042', customer: 'Contoso Pharmaceuticals', city: 'Chicago' },
  { id: 'A-1043', customer: 'Fabrikam', city: 'Portland' },
  { id: 'A-1044', customer: 'Tailspin Toys', city: 'Denver' },
];

type OrderTableProps = Pick<
  TableProps,
  | 'stickyColumns'
  | 'isStriped'
  | 'hasStripedColumns'
  | 'selectionMode'
  | 'defaultSelectedKeys'
> & {
  /** The width of the place the table stands in, in pixels. */
  width?: number;
  dir?: 'ltr' | 'rtl';
};

/** A table wider than its place, with one line to a row. */
const OrderTable = ({
  width = 560,
  dir = 'ltr',
  ...props
}: OrderTableProps) => (
  <div dir={dir} style={{ width }}>
    <Table
      aria-label='Orders'
      emptyState={{ title: 'No orders' }}
      onRowAction={() => undefined}
      {...props}
    >
      <TableHeader>
        <Column isRowHeader width={100}>
          Order
        </Column>
        <Column width={240} minWidth={240}>
          Customer
        </Column>
        <Column width={200} minWidth={200}>
          City
        </Column>
        <Column width={200} minWidth={200}>
          Carrier
        </Column>
        <Column align='end' width={120}>
          Total
        </Column>
      </TableHeader>
      <TableBody items={orders}>
        {({ id, customer, city }) => (
          <Row id={id}>
            <Cell>{id}</Cell>
            <Cell>{customer}</Cell>
            <Cell>{city}</Cell>
            <Cell>Road</Cell>
            <Cell align='end'>$120.00</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  </div>
);

const meta = {
  title: 'Aria/Table/Sticky Columns',
  component: OrderTable,
  args: { stickyColumns: { first: 1, last: 1 } },
} satisfies Meta<typeof OrderTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The element that scrolls the table, and every row's cells, the headings' row first. */
const partsOf = (canvasElement: HTMLElement) => {
  const table = within(canvasElement).getByRole('grid', { name: 'Orders' });
  const scroller = table.parentElement;
  if (scroller === null) {
    throw new Error('The table stands in no scroller.');
  }
  const rows = within(table)
    .getAllByRole('row')
    .map((row) => [...row.children]);
  return { scroller, rows };
};

const boxOf = (element: Element | undefined) => {
  if (element === undefined) {
    throw new Error('The row has no such cell.');
  }
  return element.getBoundingClientRect();
};

/** Scrolls the table half way, and waits for the edges the scroll draws. */
const scrollHalfWay = (scroller: HTMLElement, sign = 1) => {
  scroller.scrollLeft =
    (sign * (scroller.scrollWidth - scroller.clientWidth)) / 2;
};

/**
 * The first and the last column stay at the sides of the frame, headings and cells alike, while the
 * others scroll between them.
 */
export const FirstAndLast: Story = {
  play: async ({ canvasElement }) => {
    const { scroller, rows } = partsOf(canvasElement);
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    const before = boxOf(rows[1]?.[1]).left;
    // The edges stand after the scroller, each where its sticky columns end.
    const edges = () => [...(scroller.parentElement?.children ?? [])].slice(1);
    const opacities = () =>
      edges().map((edge) => getComputedStyle(edge).opacity);
    // Nothing is scrolled under the first column yet, only under the last.
    await expect(opacities()).toEqual(['0', '1']);
    scrollHalfWay(scroller);
    await waitFor(() => expect(opacities()).toEqual(['1', '1']));
    const [startEdge, endEdge] = edges();
    await expect(boxOf(startEdge).left).toBeCloseTo(
      boxOf(rows[1]?.[0]).right,
      0,
    );
    await expect(boxOf(endEdge).right).toBeCloseTo(
      boxOf(rows[1]?.at(-1)).left,
      0,
    );
    const view = scroller.getBoundingClientRect();
    await expect(rows).toHaveLength(orders.length + 1);
    for (const cells of rows) {
      await expect(boxOf(cells[0]).left).toBeCloseTo(view.left, 0);
      await expect(boxOf(cells.at(-1)).right).toBeCloseTo(view.right, 0);
    }
    await expect(boxOf(rows[1]?.[1]).left).toBeLessThan(before - 50);
  },
};

/** The selection column stays with the first columns, each beside the one before it. */
export const WithSelection: Story = {
  args: {
    stickyColumns: { first: 1 },
    selectionMode: 'multiple',
    defaultSelectedKeys: ['A-1042'],
  },
  play: async ({ canvasElement }) => {
    const { scroller, rows } = partsOf(canvasElement);
    scrollHalfWay(scroller);
    const view = scroller.getBoundingClientRect();
    for (const cells of rows) {
      await expect(boxOf(cells[0]).left).toBeCloseTo(view.left, 0);
      await expect(boxOf(cells[1]).left).toBeCloseTo(boxOf(cells[0]).right, 0);
      await expect(boxOf(cells.at(-1)).right).toBeGreaterThan(view.right + 50);
    }
  },
};

/** The color a sticky cell paints: its surface, then the fills drawn over it, the lowest last. */
const stickyFill = (cell: Element) => {
  const { backgroundColor, backgroundImage } = getComputedStyle(cell);
  const fills = [
    ...backgroundImage.matchAll(/linear-gradient\((.+?\)), \1\)/g),
  ].map(([, color = '']) => color);
  if (fills.length !== 2) {
    throw new Error(`Not a sticky cell's two fills: ${backgroundImage}`);
  }
  return paintedColor(backgroundColor, ...fills.reverse());
};

/** The color a cell that scrolls paints: its own fill over its row's, over the surface. */
const scrolledFill = (cell: Element) =>
  paintedColor(
    surfaceBehind(cell.closest('table') ?? cell),
    getComputedStyle(cell.parentElement ?? cell).backgroundColor,
    getComputedStyle(cell).backgroundColor,
  );

/**
 * A sticky cell is opaque, so nothing shows through it, and looks as the rest of its row does:
 * plain, striped, selected, and each of them under the pointer.
 */
export const StickyFills: Story = {
  args: {
    isStriped: true,
    hasStripedColumns: true,
    selectionMode: 'multiple',
    defaultSelectedKeys: ['A-1043'],
  },
  play: async ({ canvasElement, userEvent }) => {
    const { rows } = partsOf(canvasElement);
    const fills = new Set<string>();
    for (const cells of rows.slice(1)) {
      // Order (1) and City (3) are in plain columns; Carrier (4) is in a striped one.
      const [first, , city] = cells.slice(1);
      if (first === undefined || city === undefined) {
        throw new Error('The row has too few cells.');
      }
      await expect(stickyFill(first)).toBe(scrolledFill(city));
      fills.add(stickyFill(first));
      await userEvent.hover(city);
      await expect(stickyFill(first)).toBe(scrolledFill(city));
      fills.add(stickyFill(first));
      await userEvent.unhover(city);
    }
    // Plain, striped, hovered, selected, and selected and hovered.
    await expect(fills.size).toBe(5);
  },
};

/** A last column that is striped keeps its stripe where it sticks. */
export const StripedStickyColumn: Story = {
  args: {
    stickyColumns: { last: 2 },
    hasStripedColumns: true,
  },
  play: async ({ canvasElement }) => {
    const { rows } = partsOf(canvasElement);
    const cells = rows[1] ?? [];
    const [, customer, , carrier, total] = cells;
    if (!customer || !carrier || !total) {
      throw new Error('The row has too few cells.');
    }
    await expect(stickyFill(carrier)).toBe(scrolledFill(customer));
    await expect(stickyFill(total)).not.toBe(stickyFill(carrier));
  },
};

/** A cell the keyboard reaches is brought clear of the sticky columns; a sticky one scrolls nothing. */
export const Keyboard: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const { scroller, rows } = partsOf(canvasElement);
    const cells = rows[1] ?? [];
    await userEvent.keyboard(
      '{Tab}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}',
    );
    await expect(cells[3]).toHaveFocus();
    await waitFor(() =>
      expect(boxOf(cells[3]).right).toBeLessThanOrEqual(
        boxOf(cells[4]).left + 1,
      ),
    );
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(cells[1]).toHaveFocus();
    await waitFor(() =>
      expect(boxOf(cells[1]).left).toBeGreaterThanOrEqual(
        boxOf(cells[0]).right - 1,
      ),
    );
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(cells[4]).toHaveFocus();
    scrollHalfWay(scroller);
    const position = scroller.scrollLeft;
    await userEvent.keyboard('{ArrowDown}');
    await expect(rows[2]?.[4]).toHaveFocus();
    await expect(scroller.scrollLeft).toBe(position);
  },
};

/** Where the sticky columns would leave too little room for the others, every column scrolls. */
export const TooNarrow: Story = {
  args: { width: 280 },
  play: async ({ canvasElement }) => {
    const { scroller, rows } = partsOf(canvasElement);
    scrollHalfWay(scroller);
    const view = scroller.getBoundingClientRect();
    await expect(boxOf(rows[1]?.[0]).right).toBeLessThan(view.left);
    await expect(boxOf(rows[0]?.[0]).right).toBeLessThan(view.left);
  },
};

/** In a right-to-left page, the first column stays at the right and the last at the left. */
export const RightToLeft: Story = {
  args: { dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { scroller, rows } = partsOf(canvasElement);
    scrollHalfWay(scroller, -1);
    const view = scroller.getBoundingClientRect();
    for (const cells of rows) {
      await expect(boxOf(cells[0]).right).toBeCloseTo(view.right, 0);
      await expect(boxOf(cells.at(-1)).left).toBeCloseTo(view.left, 0);
    }
  },
};

/** A column that gets wider, as a resized one does, moves the sticky column beside it. */
export const WidenedColumn: Story = {
  args: { stickyColumns: { first: 2 } },
  play: async ({ canvasElement }) => {
    const { scroller, rows } = partsOf(canvasElement);
    const [order] = rows[0] ?? [];
    if (!(order instanceof HTMLElement)) {
      throw new Error('The table has no first heading.');
    }
    order.style.minWidth = '140px';
    scrollHalfWay(scroller);
    await waitFor(() =>
      expect(boxOf(rows[1]?.[1]).left).toBeCloseTo(
        boxOf(rows[1]?.[0]).right,
        0,
      ),
    );
    await expect(boxOf(rows[1]?.[0]).width).toBeCloseTo(140, 0);
  },
};

/** The focus ring of a row stands over its sticky cells, whole, not under them. */
export const RowFocusRing: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const { rows } = partsOf(canvasElement);
    await userEvent.keyboard('{Tab}');
    const cell = rows[1]?.[0];
    const row = cell?.parentElement;
    if (!row) {
      throw new Error('The table has no first row.');
    }
    await expect(row).toHaveFocus();
    const ring = getComputedStyle(row, '::after');
    await expect(ring.outlineStyle).toBe('solid');
    await expect(parseFloat(ring.width)).toBeCloseTo(boxOf(row).width, 0);
    await expect(Number(ring.zIndex)).toBeGreaterThan(
      Number(getComputedStyle(cell).zIndex),
    );
  },
};

/** Two controls in a sticky cell: moving from one to the other scrolls nothing. */
export const ControlsInStickyCell: Story = {
  render: () => (
    <div style={{ width: 480 }}>
      <Table
        aria-label='Orders'
        emptyState={{ title: 'No orders' }}
        stickyColumns={{ first: 1, last: 1 }}
      >
        <TableHeader>
          <Column isRowHeader minWidth={100}>
            Order
          </Column>
          <Column minWidth={600}>Customer</Column>
          <Column>Actions</Column>
        </TableHeader>
        <TableBody>
          <Row id='A-1041'>
            <Cell>A-1041</Cell>
            <Cell>Northwind Traders</Cell>
            <Cell>
              <Button>Edit</Button>
              <Button>Copy</Button>
            </Cell>
          </Row>
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { scroller } = partsOf(canvasElement);
    await userEvent.keyboard('{Tab}{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Copy' })).toHaveFocus();
    scrollHalfWay(scroller);
    const position = scroller.scrollLeft;
    await expect(position).toBeGreaterThan(50);
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Edit' })).toHaveFocus();
    await expect(scroller.scrollLeft).toBe(position);
  },
};

/** A resizer before a sticky heading stands inside its own heading, where nothing covers it. */
export const ResizersBesideStickyHeadings: Story = {
  render: () => (
    <div style={{ width: 640 }}>
      <Table
        aria-label='Orders'
        emptyState={{ title: 'No orders' }}
        stickyColumns={{ first: 2, last: 1 }}
        allowsColumnResizing
      >
        <TableHeader>
          <Column isRowHeader defaultWidth={120}>
            Order
          </Column>
          <Column defaultWidth={140}>Customer</Column>
          <Column defaultWidth={400}>City</Column>
          <Column defaultWidth={120}>Total</Column>
        </TableHeader>
        <TableBody>
          <Row id='A-1041'>
            <Cell>A-1041</Cell>
            <Cell>Northwind Traders</Cell>
            <Cell>Seattle</Cell>
            <Cell>$120.00</Cell>
          </Row>
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { rows } = partsOf(canvasElement);
    const [order, customer, city] = rows[0] ?? [];
    const overhangOf = (heading: Element | undefined) =>
      boxOf(heading?.querySelector('.cursor-col-resize') ?? undefined).right -
      boxOf(heading).right;
    await expect(overhangOf(order)).toBeLessThanOrEqual(0);
    await expect(overhangOf(customer)).toBeGreaterThan(0);
    await expect(overhangOf(city)).toBeLessThanOrEqual(0);
  },
};
