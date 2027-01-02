import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Link } from '../../aria/link/component.js';
import { HeatmapChart } from './index.js';
import type { HeatmapChartSeries } from './types.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday'];
const HOURS = ['09:00', '10:00', '11:00', '12:00'];

/** Orders from 0 to 110, and none known for Wednesday at noon. */
const ORDERS: HeatmapChartSeries = {
  name: 'Orders',
  data: DAYS.flatMap((y, row) =>
    HOURS.map((x, column) => ({
      x,
      y,
      value: row === 2 && column === 3 ? null : (row * 4 + column) * 11,
    })),
  ),
};

const meta = {
  title: 'Composites/HeatmapChart',
  component: HeatmapChart,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Orders by weekday and hour',
    series: ORDERS,
    emptyState: 'No orders this week',
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[36rem] max-w-full rounded-lg border p-6'>
      <HeatmapChart {...args} />
    </div>
  ),
} satisfies Meta<typeof HeatmapChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const cellsIn = (canvasElement: HTMLElement) =>
  canvasElement.querySelectorAll<SVGElement>('[data-cell]');
const drawn = (canvasElement: HTMLElement) =>
  waitFor(() => expect(cellsIn(canvasElement)).toHaveLength(12));
const plotIn = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole('application', {
    name: 'Orders by weekday and hour',
  });
const readoutIn = (canvasElement: HTMLElement) =>
  plotIn(canvasElement).querySelector('[aria-live]');
const tooltipIn = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector<HTMLElement>('[inert]');

/** The middle of an element, down the page. */
const middleOf = (element: Element | undefined) => {
  const box = element?.getBoundingClientRect();
  return box === undefined ? Number.NaN : box.top + box.height / 2;
};

/** The pixel a CSS color is drawn as. */
const pixelOf = (color: string) => {
  const context = document
    .createElement('canvas')
    .getContext('2d', { colorSpace: 'srgb' });
  if (context === null) {
    throw new Error('No canvas');
  }
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
};
const luminance = (color: string) => {
  const [r = 0, g = 0, b = 0] = pixelOf(color).map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (one: string, other: string) => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  );
  return (high + 0.05) / (low + 0.05);
};

/** The arrow keys move between the cells, each announced, and Enter pins the tooltip. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    // Each row's name is level with its cells.
    for (const [row, day] of DAYS.entries()) {
      await expect(
        Math.abs(
          middleOf(canvas.getAllByText(day).at(-1)) -
            middleOf(cellsIn(canvasElement)[row * HOURS.length]),
        ),
      ).toBeLessThan(2);
    }
    await userEvent.tab();
    await expect(plotIn(canvasElement)).toHaveFocus();
    await expect(readoutIn(canvasElement)).toHaveTextContent(
      'Monday, 09:00, 0',
    );
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await expect(readoutIn(canvasElement)).toHaveTextContent(
      'Tuesday, 10:00, 55',
    );
    await waitFor(() =>
      expect(tooltipIn(canvasElement)).toHaveTextContent('Tuesday, 10:00'),
    );
    await userEvent.keyboard('{Control>}{End}{/Control}');
    // Missing data is not zero.
    await expect(readoutIn(canvasElement)).toHaveTextContent(
      'Wednesday, 12:00, No data',
    );
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    const page = within(canvasElement.ownerDocument.body);
    const pinned = await page.findByRole('dialog', {
      name: 'Wednesday, 11:00',
    });
    await expect(pinned).toHaveTextContent('110');
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await expect(plotIn(canvasElement)).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(tooltipIn(canvasElement)).not.toBeInTheDocument();
  },
};

/** Hovering displays the tooltip; a press is the app's when it asks for it. */
export const CellPress: Story = {
  args: { onCellPress: fn() },
  play: async ({ args, canvasElement }) => {
    await drawn(canvasElement);
    const cell = cellsIn(canvasElement)[6];
    if (cell === undefined) {
      throw new Error('No cell');
    }
    const box = cell.getBoundingClientRect();
    const coords = { clientX: box.x + 5, clientY: box.y + 5 };
    const plot = plotIn(canvasElement);
    await userEvent.pointer({ target: plot, coords });
    await waitFor(() =>
      expect(tooltipIn(canvasElement)).toHaveTextContent('Tuesday, 11:00'),
    );
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: plot, coords },
      { keys: '[/MouseLeft]', target: plot, coords },
    ]);
    await expect(args.onCellPress).toHaveBeenCalledWith({
      x: '11:00',
      y: 'Tuesday',
      value: 66,
    });
    await expect(
      within(canvasElement.ownerDocument.body).queryByRole('dialog'),
    ).not.toBeInTheDocument();
  },
};

/** The values in the cells read on every color, from the weakest to the strongest of both. */
export const CellValues: Story = {
  args: { hasCellValues: true, colorScale: { midpoint: 55 } },
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    const written = [...cellsIn(canvasElement)].flatMap((cell) => {
      const [rect, text] = [
        cell.querySelector('rect'),
        cell.querySelector('text'),
      ];
      return rect && text ? [{ rect, text }] : [];
    });
    await expect(written).toHaveLength(11);
    for (const { rect, text } of written) {
      await expect(
        contrast(getComputedStyle(rect).fill, getComputedStyle(text).fill),
      ).toBeGreaterThanOrEqual(4.5);
    }
  },
};

/** With thresholds, each step of the legend has its range, and the cells have its colors only. */
export const Thresholds: Story = {
  args: { colorScale: { thresholds: [20, 80] } },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    const legend = canvas.getByRole('group', { name: 'Legend: Orders' });
    await expect(legend).toHaveTextContent('< 2020 – 80≥ 80No data');
    const fills = [...canvasElement.querySelectorAll('[data-cell] rect')].map(
      (rect) => getComputedStyle(rect).fill,
    );
    await expect(new Set(fills).size).toBe(3);
  },
};

/** The app's own colors, one for each step. */
export const OwnColors: Story = {
  args: {
    hasCellValues: true,
    colorScale: {
      thresholds: [20, 80],
      colors: ['rgb(0, 128, 0)', 'rgb(255, 255, 0)', 'rgb(128, 0, 0)'],
    },
  },
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    const fills = [...canvasElement.querySelectorAll('[data-cell] rect')].map(
      (rect) => getComputedStyle(rect).fill,
    );
    await expect([...new Set(fills)]).toEqual([
      'rgb(0, 128, 0)',
      'rgb(255, 255, 0)',
      'rgb(128, 0, 0)',
    ]);
  },
};

/** The table has the same rows and columns as the chart. */
export const TableView: Story = {
  args: { yAxis: { title: 'Weekday' } },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const table = canvas.getByRole('grid', {
      name: 'Orders by weekday and hour',
    });
    await expect(
      within(table).getByRole('columnheader', { name: 'Weekday' }),
    ).toBeVisible();
    await expect(
      within(table).getByRole('row', { name: 'Wednesday' }),
    ).toHaveTextContent('Wednesday8899110No data');
  },
};

const RollingHours = () => {
  const [hours, setHours] = useState(HOURS);
  return (
    <div className='bg-surface w-[36rem] p-6'>
      <HeatmapChart
        aria-label='Orders by weekday and hour'
        series={ORDERS}
        xAxis={{ categories: hours }}
        emptyState='No orders this week'
        tooltip={{
          footer: () => (
            <button type='button' onClick={() => setHours(hours.slice(1))}>
              Drop the first hour
            </button>
          ),
        }}
      />
    </div>
  );
};

/** New data that moves the pinned cell leaves its tooltip on it, and closes it when the cell goes. */
export const PinnedThroughNewData: Story = {
  render: () => <RollingHours />,
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    const page = within(canvasElement.ownerDocument.body);
    const pinned = await page.findByRole('dialog', { name: 'Monday, 10:00' });
    const drop = { name: 'Drop the first hour' };
    await userEvent.click(within(pinned).getByRole('button', drop));
    await waitFor(() => expect(cellsIn(canvasElement)).toHaveLength(9));
    await expect(
      page.getByRole('dialog', { name: 'Monday, 10:00' }),
    ).toHaveTextContent('11');
    await userEvent.click(page.getByRole('button', drop));
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  },
};

/** In a container too short for its rows, they scroll, each still beside its name. */
export const ShortContainer: Story = {
  args: {
    isFullHeight: true,
    series: {
      name: 'Orders',
      data: Array.from({ length: 24 }, (_, row) => ({
        x: 'Orders',
        y: `Shop ${String(row + 1)}`,
        value: row,
      })),
    },
  },
  render: (args) => (
    <div className='bg-surface h-72 w-96 p-4'>
      <HeatmapChart {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(cellsIn(canvasElement)).toHaveLength(24));
    const last = cellsIn(canvasElement)[23];
    await expect(
      Math.abs(
        middleOf(canvas.getAllByText('Shop 24').at(-1)) - middleOf(last),
      ),
    ).toBeLessThan(2);
    await expect(
      canvas
        .getByText('Orders', { selector: '[aria-hidden] > span' })
        .getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(last?.getBoundingClientRect().bottom ?? Infinity);
  },
};

/** In a narrow container the cells scroll beside the names of the rows. */
export const Narrow: Story = {
  args: { chartMinWidth: 480 },
  render: (args) => (
    <div className='bg-surface w-72 p-2'>
      <HeatmapChart {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    const name = canvas.getAllByText('Monday').at(-1);
    const before = name?.getBoundingClientRect().right;
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    const last = cellsIn(canvasElement)[3];
    await waitFor(() =>
      expect(last?.getBoundingClientRect().right).toBeLessThanOrEqual(
        canvasElement.getBoundingClientRect().left + 320,
      ),
    );
    await expect(name?.getBoundingClientRect().right).toBe(before);
  },
};

/** In a right-to-left language the first column is at the right, and the left arrow moves on. */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='bg-surface w-[36rem] p-6'>
        <HeatmapChart {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    const [first, second] = cellsIn(canvasElement);
    await expect(first?.getBoundingClientRect().left).toBeGreaterThan(
      second?.getBoundingClientRect().left ?? Infinity,
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(readoutIn(canvasElement)).toHaveTextContent('Monday, 10:00');
  },
};

/** Without data, the state's words stand in the place of the cells. */
export const Empty: Story = {
  args: { series: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No orders this week')).toBeVisible();
    await expect(canvas.queryByRole('application')).not.toBeInTheDocument();
  },
};

/** The first load, and a failure with data, which keeps the cells in view. */
export const LoadingAndFailed: Story = {
  render: (args) => (
    <div className='bg-surface flex w-[36rem] flex-col gap-6 p-6'>
      <HeatmapChart {...args} series={null} isPending pendingText='Loading' />
      <HeatmapChart {...args} error='The orders could not be read.' />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Loading')).toBeVisible();
    await drawn(canvasElement);
    await expect(
      canvas.getByText('The orders could not be read.'),
    ).toBeVisible();
  },
};

/** A link in the tooltip is reached once it is pinned. */
export const TooltipLink: Story = {
  args: {
    tooltip: { footer: ({ y }) => <Link href='#orders'>Orders of {y}</Link> },
  },
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const link = await within(canvasElement.ownerDocument.body).findByRole(
      'link',
      { name: 'Orders of Monday' },
    );
    await expect(link).toBeVisible();
  },
};
