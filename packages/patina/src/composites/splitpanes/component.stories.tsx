import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, waitFor } from 'storybook/test';

import { SplitPane, SplitPanes } from './index.js';

const meta = {
  title: 'Composites/SplitPanes',
  component: SplitPanes,
  args: { onResize: fn(), onResizeEnd: fn(), children: null },
  decorators: [
    (Story) => (
      <div className='h-80 w-[812px]'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SplitPanes>;

export default meta;
type Story = StoryObj<typeof meta>;

const widthOf = (element: HTMLElement) =>
  Math.round(element.getBoundingClientRect().width);
const heightOf = (element: HTMLElement) =>
  Math.round(element.getBoundingClientRect().height);

/** Drags from the middle of an element, as a mouse does. */
const drag = (element: HTMLElement, x: number, y = 0) => {
  const box = element.getBoundingClientRect();
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const at = (type: string, moved: number) =>
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      pointerType: 'mouse',
      clientX: from.x + x * moved,
      clientY: from.y + y * moved,
    });
  element.dispatchEvent(at('pointerdown', 0));
  globalThis.dispatchEvent(at('pointermove', 0.5));
  globalThis.dispatchEvent(at('pointermove', 1));
  globalThis.dispatchEvent(at('pointerup', 1));
};

/** A drag and the arrow keys resize the panes, within their limits, and the sizes are reported. */
export const Default: Story = {
  render: (args) => (
    <SplitPanes {...args}>
      <SplitPane
        id='orders'
        aria-label='Orders'
        defaultSize={300}
        minSize={200}
      >
        <p className='p-3 text-sm'>SO-1041, SO-1042, SO-1043</p>
      </SplitPane>
      <SplitPane id='details' aria-label='Details' minSize={300}>
        <p className='p-3 text-sm'>Contoso, 3 items, shipped</p>
      </SplitPane>
    </SplitPanes>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const orders = canvas.getByRole('group', { name: 'Orders' });
    const details = canvas.getByRole('group', { name: 'Details' });
    const divider = canvas.getByRole('separator', { name: 'Orders' });
    await expect(widthOf(orders)).toBe(300);
    await expect(widthOf(details)).toBe(500);
    await waitFor(() => expect(divider).toHaveAttribute('aria-valuenow', '38'));
    await expect(divider).toHaveAttribute('aria-valuemin', '25');
    await expect(divider).toHaveAttribute('aria-valuemax', '63');

    drag(divider, 100);
    await waitFor(() => expect(widthOf(orders)).toBe(400));
    await expect(args.onResizeEnd).toHaveBeenCalledOnce();
    await expect(args.onResizeEnd).toHaveBeenLastCalledWith(
      new Map([['orders', 400]]),
    );
    drag(divider, 400);
    await waitFor(() => expect(widthOf(orders)).toBe(500));

    await userEvent.tab();
    await expect(divider).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await waitFor(() => expect(widthOf(orders)).toBe(480));
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await expect(widthOf(orders)).toBe(480);
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(widthOf(orders)).toBe(200));
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(widthOf(orders)).toBe(500));
  },
};

/** A pane collapses by a drag or Enter, and returns to its size by Enter or an arrow. */
export const Collapsible: Story = {
  render: (args) => (
    <SplitPanes {...args}>
      <SplitPane
        isCollapsible
        id='filters'
        aria-label='Filters'
        defaultSize={240}
        minSize={200}
      >
        <button type='button'>Apply</button>
      </SplitPane>
      <SplitPane id='results' aria-label='Results'>
        <p className='p-3 text-sm'>24 invoices</p>
      </SplitPane>
    </SplitPanes>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const filters = canvas.getByRole('group', { name: 'Filters' });
    const divider = canvas.getByRole('separator', { name: 'Filters' });
    await userEvent.tab();
    await userEvent.tab();
    await expect(divider).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(widthOf(filters)).toBe(0));
    await expect(filters).not.toBeVisible();
    await expect(divider).toHaveAttribute('aria-valuenow', '0');
    // The size to store is the one it expands to.
    await expect(args.onResizeEnd).toHaveBeenLastCalledWith(
      new Map([['filters', 240]]),
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(widthOf(filters)).toBe(240));

    drag(divider, -160);
    await waitFor(() => expect(widthOf(filters)).toBe(0));
    await userEvent.keyboard('{Home}{ArrowLeft}');
    await expect(widthOf(filters)).toBe(0);
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(widthOf(filters)).toBe(240));
    await expect(filters).toBeVisible();
    drag(divider, -60);
    await waitFor(() => expect(widthOf(filters)).toBe(200));
    drag(divider, -160);
    await waitFor(() => expect(widthOf(filters)).toBe(0));
    drag(divider, 260);
    await waitFor(() => expect(widthOf(filters)).toBe(260));
  },
};

const ControlledPanes = ({ allows }: { allows: boolean }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  return (
    <>
      <button type='button' onClick={() => setIsCollapsed(!isCollapsed)}>
        Toggle filters
      </button>
      <SplitPanes>
        <SplitPane
          isCollapsible
          id='filters'
          aria-label='Filters'
          className='p-4'
          defaultSize='30%'
          minSize={200}
          isCollapsed={isCollapsed}
          onCollapsedChange={(next) => setIsCollapsed(allows && next)}
        >
          Filters
        </SplitPane>
        <SplitPane id='results' aria-label='Results' defaultSize='40%'>
          Results
        </SplitPane>
        <SplitPane id='invoice' aria-label='Invoice' defaultSize='30%'>
          Invoice
        </SplitPane>
      </SplitPanes>
    </>
  );
};

/** Collapsed by its divider and expanded by the app, every pane returns to the size it had. */
export const Controlled: Story = {
  render: () => <ControlledPanes allows />,
  play: async ({ canvas, userEvent }) => {
    const panes = ['Filters', 'Results', 'Invoice'].map((name) =>
      canvas.getByRole('group', { name }),
    );
    const before = panes.map(widthOf);
    drag(canvas.getByRole('separator', { name: 'Filters' }), -200);
    await waitFor(() => expect(panes.map(widthOf)[0]).toBe(0));
    await userEvent.click(canvas.getByRole('button'));
    await waitFor(() => expect(panes.map(widthOf)).toEqual(before));
  },
};

/** An app that refuses the collapse keeps the pane at its minimum size. */
export const RefusedCollapse: Story = {
  render: () => <ControlledPanes allows={false} />,
  play: async ({ canvas }) => {
    const filters = canvas.getByRole('group', { name: 'Filters' });
    const invoice = canvas.getByRole('group', { name: 'Invoice' });
    const before = widthOf(invoice);
    drag(canvas.getByRole('separator', { name: 'Filters' }), -200);
    await waitFor(() => expect(widthOf(filters)).toBe(200));
    await expect(Math.abs(widthOf(invoice) - before)).toBeLessThan(2);
  },
};

/** Panes whose sizes leave room over: a drag moves only the two beside the divider. */
export const RoomOver: Story = {
  render: (args) => (
    <SplitPanes {...args}>
      {['One', 'Two', 'Three'].map((name) => (
        <SplitPane key={name} id={name} aria-label={name} defaultSize={120}>
          {name}
        </SplitPane>
      ))}
    </SplitPanes>
  ),
  play: async ({ canvas }) => {
    const one = canvas.getByRole('group', { name: 'One' });
    const three = canvas.getByRole('group', { name: 'Three' });
    const before = [one, three].map(widthOf);
    drag(canvas.getByRole('separator', { name: 'One' }), 30);
    await waitFor(() =>
      expect(Math.abs(widthOf(one) - (before[0] ?? 0) - 30)).toBeLessThan(2),
    );
    await expect(Math.abs(widthOf(three) - (before[1] ?? 0))).toBeLessThan(2);
  },
};

/** Three panes: a divider moves the two beside it, and leaves the third as it is. */
export const ThreePanes: Story = {
  render: (args) => (
    <SplitPanes {...args}>
      <SplitPane id='list' aria-label='List' defaultSize='25%'>
        <p className='p-3 text-sm'>List</p>
      </SplitPane>
      <SplitPane id='order' aria-label='Order'>
        <p className='p-3 text-sm'>Order</p>
      </SplitPane>
      <SplitPane id='customer' aria-label='Customer'>
        <p className='p-3 text-sm'>Customer</p>
      </SplitPane>
    </SplitPanes>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('group', { name: 'List' });
    const order = canvas.getByRole('group', { name: 'Order' });
    const customer = canvas.getByRole('group', { name: 'Customer' });
    const before = [list, order, customer].map(widthOf);
    drag(canvas.getByRole('separator', { name: 'List' }), 50);
    await waitFor(() =>
      expect(widthOf(list)).toBeGreaterThan((before[0] ?? 0) + 48),
    );
    await expect(Math.abs(widthOf(customer) - (before[2] ?? 0))).toBeLessThan(
      2,
    );
    const listNow = widthOf(list);
    drag(canvas.getByRole('separator', { name: 'Order' }), 40);
    await waitFor(() =>
      expect(widthOf(customer)).toBeLessThan((before[2] ?? 0) - 38),
    );
    await expect(Math.abs(widthOf(list) - listNow)).toBeLessThan(2);
  },
};

/** Panes one above the other. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <SplitPanes {...args}>
      <SplitPane id='chart' aria-label='Chart' defaultSize='50%'>
        <p className='p-3 text-sm'>Orders by month</p>
      </SplitPane>
      <SplitPane id='table' aria-label='Table'>
        <p className='p-3 text-sm'>Orders</p>
      </SplitPane>
    </SplitPanes>
  ),
  play: async ({ canvas, userEvent }) => {
    const chart = canvas.getByRole('group', { name: 'Chart' });
    const divider = canvas.getByRole('separator', { name: 'Chart' });
    await expect(divider).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(heightOf(chart)).toBe(160);
    drag(divider, 0, 40);
    await waitFor(() => expect(heightOf(chart)).toBe(200));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(heightOf(chart)).toBe(190));
  },
};

/** In a narrow container the panes are stacked, without dividers, and a collapsed one is shown. */
export const Stacked: Story = {
  render: (args) => (
    <div className='h-full w-80'>
      <SplitPanes {...args}>
        <SplitPane
          defaultCollapsed
          isCollapsible
          id='orders'
          aria-label='Orders'
          defaultSize={300}
        >
          <p className='text-sm'>SO-1041</p>
        </SplitPane>
        <SplitPane id='details' aria-label='Details'>
          <p className='text-sm'>Contoso</p>
        </SplitPane>
      </SplitPanes>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('separator')).not.toBeInTheDocument();
    const orders = canvas.getByRole('group', { name: 'Orders' });
    const details = canvas.getByRole('group', { name: 'Details' });
    await expect(orders).toBeVisible();
    await expect(widthOf(orders)).toBe(320);
    await expect(details.getBoundingClientRect().top).toBeGreaterThan(
      orders.getBoundingClientRect().bottom,
    );
  },
};

/** In a right-to-left language the first pane is at the right, and grows to the left. */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='h-full'>
        <SplitPanes {...args}>
          <SplitPane id='orders' aria-label='Orders' defaultSize={300}>
            <p className='p-3 text-sm'>SO-1041</p>
          </SplitPane>
          <SplitPane id='details' aria-label='Details'>
            <p className='p-3 text-sm'>Contoso</p>
          </SplitPane>
        </SplitPanes>
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    const orders = canvas.getByRole('group', { name: 'Orders' });
    drag(canvas.getByRole('separator', { name: 'Orders' }), -50);
    await waitFor(() => expect(widthOf(orders)).toBe(350));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(widthOf(orders)).toBe(360));
  },
};
