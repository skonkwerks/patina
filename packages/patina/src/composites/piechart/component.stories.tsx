import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/component.js';
import { Link } from '../../aria/link/component.js';
import { PieChart } from './index.js';
import type { PieChartProps, PieChartRef, PieChartSeries } from './types.js';

const ORDERS: PieChartSeries = {
  type: 'donut',
  name: 'Orders this week',
  data: [
    { id: 'delivered', name: 'Delivered', y: 119 },
    { id: 'returned', name: 'Returned', y: 18 },
    { id: 'cancelled', name: 'Cancelled', y: 7 },
  ],
};

const meta = {
  title: 'Composites/PieChart',
  component: PieChart,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'How orders end',
    series: ORDERS,
    innerAreaTitle: '144',
    innerAreaDescription: 'orders ended',
    emptyState: 'No orders ended this week',
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[36rem] max-w-full rounded-lg border p-6'>
      <PieChart {...args} />
    </div>
  ),
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The slices drawn, by the name a screen reader reads for each. */
const slicesIn = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll('path[role="img"]')].map((path) =>
    path.getAttribute('aria-label'),
  );
/** The labels in view beside the ring. */
const labelsIn = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll<HTMLElement>('[data-segment]')]
    .filter((label) => getComputedStyle(label).visibility === 'visible')
    .map((label) => label.textContent);
const tooltipIn = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector<HTMLElement>('[inert]');
const readoutIn = (canvasElement: HTMLElement) =>
  canvasElement.querySelector('[role="application"] [aria-live]');

/** Waits for the plot to be measured and its slices drawn. */
const drawn = async (canvasElement: HTMLElement, count: number) =>
  waitFor(() => expect(slicesIn(canvasElement)).toHaveLength(count));

/**
 * A donut with a figure in its middle. Each slice is labelled beside the ring, and the legend names
 * each segment with its value and its percentage.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await expect(slicesIn(canvasElement)).toEqual([
      'Delivered 119 83%',
      'Returned 18 13%',
      'Cancelled 7 4.9%',
    ]);
    await waitFor(() =>
      expect(labelsIn(canvasElement)).toEqual([
        'Delivered',
        'Returned',
        'Cancelled',
      ]),
    );
    const plot = canvas.getByRole('application', { name: 'How orders end' });
    await expect(plot).toHaveAccessibleDescription(
      'Orders this week 144 orders ended',
    );
    await expect(plot).toHaveAttribute('aria-roledescription', 'pie chart');
    await expect(
      canvas.getByRole('toolbar', { name: 'Legend' }),
    ).toHaveTextContent('Delivered 119 83%Returned 18 13%Cancelled 7 4.9%');
  },
};

/** A pie has no middle, so the figure is not drawn. A label may have a line under it. */
export const Pie: Story = {
  args: {
    series: { ...ORDERS, type: 'pie' },
    segmentDescription: ({ segmentValue, totalValue }) =>
      `${String(segmentValue)} of ${String(totalValue)}`,
  },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await expect(canvas.queryByText('orders ended')).toBeNull();
    await waitFor(() =>
      expect(labelsIn(canvasElement)).toContain('Delivered119 of 144'),
    );
  },
};

/**
 * From the keyboard: Tab reaches the plot on the first segment; the arrows move between the slices
 * and stop at the ends. The tooltip and the live readout say each one. Escape clears the mark.
 */
export const Keyboard: Story = {
  render: (args) => (
    <div className='w-[36rem] max-w-full pt-24'>
      <PieChart {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await userEvent.tab();
    await expect(canvas.getByRole('application')).toHaveFocus();
    const readout = readoutIn(canvasElement);
    await expect(readout).toHaveTextContent(
      'Delivered, Value 119, Percentage 83%',
    );
    await userEvent.keyboard('{ArrowLeft}');
    await expect(readout).toHaveTextContent(/^Delivered/);
    await userEvent.keyboard('{ArrowRight}{ArrowDown}{ArrowRight}');
    await expect(readout).toHaveTextContent(/^Cancelled/);
    await expect(tooltipIn(canvasElement)).toHaveTextContent(
      'CancelledValue 7Percentage 4.9%',
    );
    // It stands above the slice's side of the ring, not over the ring.
    const anchor = canvasElement.querySelector('.size-px');
    await waitFor(() =>
      expect(
        Math.abs(
          (tooltipIn(canvasElement)?.getBoundingClientRect().bottom ?? 0) -
            (anchor?.getBoundingClientRect().bottom ?? 0),
        ),
      ).toBeLessThan(2),
    );
    await userEvent.keyboard('{Home}');
    await expect(readout).toHaveTextContent(/^Delivered/);
    await userEvent.keyboard('{Escape}');
    await expect(tooltipIn(canvasElement)).toBeNull();
    await expect(readout).toBeEmptyDOMElement();
  },
};

/**
 * Enter, or a press on a slice, pins the tooltip, which takes the focus, so a link in its footer is
 * reached. Escape closes it, the slice still marked.
 */
export const PinnedTooltip: Story = {
  args: {
    tooltip: {
      details: ({ segmentValue, totalValue }) => [
        {
          key: 'Orders',
          value: `${String(segmentValue)} / ${String(totalValue)}`,
        },
      ],
      footer: ({ segmentId }) => (
        <Link href={`#${segmentId ?? ''}`}>See the orders</Link>
      ),
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await drawn(canvasElement, 3);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    const pinned = await page.findByRole('dialog', { name: 'Returned' });
    await expect(pinned).toHaveTextContent('Orders 18 / 144');
    await waitFor(() => expect(pinned.matches(':focus-within')).toBe(true));
    await expect(
      within(pinned).getByRole('link', { name: 'See the orders' }),
    ).toHaveAttribute('href', '#returned');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
    const plot = canvas.getByRole('application');
    await waitFor(() => expect(plot).toHaveFocus());
    await expect(tooltipIn(canvasElement)).toHaveTextContent(/^Returned/);

    // A press on the ring's right side pins the first slice; one in its middle pins none.
    const box = plot.getBoundingClientRect();
    const pressAt = (fromCenter: number) =>
      userEvent.pointer({
        keys: '[MouseLeft]',
        target: plot,
        coords: {
          clientX: box.left + box.width / 2 + fromCenter,
          clientY: box.top + box.height / 2,
        },
      });
    await pressAt(0);
    await expect(page.queryByRole('dialog')).toBeNull();
    await pressAt(65);
    await expect(
      await page.findByRole('dialog', { name: 'Delivered' }),
    ).toBeVisible();
  },
};

/**
 * A legend item hides its segment: the percentages are then of those left, and the item stays, marked,
 * with its value. With every one hidden the chart says so, and the legend brings them back.
 */
export const LegendToggles: Story = {
  args: { onVisibleSegmentsChange: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    const item = (name: RegExp) => canvas.getByRole('button', { name });
    await userEvent.click(item(/^Delivered/));
    await expect(args.onVisibleSegmentsChange).toHaveBeenLastCalledWith([
      'returned',
      'cancelled',
    ]);
    await expect(item(/^Delivered/)).toHaveAttribute('aria-pressed', 'false');
    await expect(item(/^Delivered/)).toHaveTextContent('Delivered 119 Hidden');
    await expect(slicesIn(canvasElement)).toEqual([
      'Returned 18 72%',
      'Cancelled 7 28%',
    ]);
    // The middle is the app's: it does not change.
    await expect(canvas.getByText('144')).toBeVisible();

    await userEvent.click(item(/^Returned/));
    await expect(slicesIn(canvasElement)).toEqual(['Cancelled 7 100%']);
    await userEvent.click(item(/^Cancelled/));
    await expect(
      canvas.getByText('Every segment is hidden. Show one to see the chart.'),
    ).toBeVisible();
    await expect(canvas.queryByText('144')).toBeNull();
    await userEvent.click(item(/^Cancelled/));
    await drawn(canvasElement, 1);
  },
};

/** The table: every segment, a hidden one marked and with no percentage, and the total of the rest. */
export const TableView: Story = {
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const rows = () =>
      within(canvas.getByRole('grid', { name: 'How orders end' }))
        .getAllByRole('row')
        .map((row) =>
          [...row.children].map((cell) => cell.textContent.trim()).join('|'),
        );
    await expect(rows()).toEqual([
      'Name|Value|Percentage',
      'Delivered|119|83%',
      'Returned|18|13%',
      'Cancelled|7|4.9%',
      'Total|144|',
    ]);
    await userEvent.click(canvas.getByRole('button', { name: /^Returned/ }));
    await expect(rows().slice(2)).toEqual([
      'Returned Hidden|18|',
      'Cancelled|7|5.6%',
      'Total shown|126|',
    ]);
  },
};

/**
 * Without a legend, a segment with no label beside its slice is still named under the chart, and
 * once hidden there it can be shown again. A tiny slice has none, and neither do a zero and a
 * missing value, which have no slice.
 */
export const SmallSegmentsWithoutLegend: Story = {
  args: {
    hasLegend: false,
    formatValue: (value) => `${String(value)} orders`,
    series: {
      ...ORDERS,
      data: [
        { name: 'Delivered', y: 20_000 },
        { name: 'Returned', y: 4_000 },
        { name: 'Lost', y: 3 },
        { name: 'Damaged', y: 0 },
        { name: 'Unknown', y: null },
      ],
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await waitFor(() =>
      expect(labelsIn(canvasElement)).toEqual(['Delivered', 'Returned']),
    );
    const lost = canvas.getByRole('button', { name: /^Lost/ });
    await expect(lost).toHaveTextContent('Lost 3 orders <0.1%');
    await expect(canvas.getByRole('toolbar').children).toHaveLength(1);
    await userEvent.click(lost);
    await drawn(canvasElement, 2);
    await userEvent.click(canvas.getByRole('button', { name: /^Lost/ }));
    await drawn(canvasElement, 3);
  },
};

/** The legend names a zero and a missing value too, in their own words. */
export const ZeroAndNoData: Story = {
  args: {
    series: {
      ...ORDERS,
      data: [
        { name: 'Delivered', y: 12 },
        { name: 'Damaged', y: 0 },
        { name: 'Unknown', y: null },
      ],
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 1);
    await expect(canvas.getByRole('toolbar')).toHaveTextContent(
      'Delivered 12 100%Damaged 0 0%Unknown No data',
    );
  },
};

/** The app holds the segments shown, writes the middle from them, and shows all from its own button. */
const WithItsOwnMiddle = (args: PieChartProps) => {
  const [visible, setVisible] = useState([
    'delivered',
    'returned',
    'cancelled',
  ]);
  const chart = useRef<PieChartRef>(null);
  const sum = ORDERS.data
    .filter(({ id }) => id !== undefined && visible.includes(id))
    .reduce((total, { y }) => total + (y ?? 0), 0);
  return (
    <PieChart
      {...args}
      ref={chart}
      visibleSegments={visible}
      onVisibleSegmentsChange={setVisible}
      innerAreaTitle={String(sum)}
      innerAreaDescription={sum === 144 ? 'orders ended' : 'of 144 shown'}
      noMatchState={
        <Button onPress={() => chart.current?.showAllSegments()}>
          Show all
        </Button>
      }
      legendActions={
        <Button
          size='sm'
          onPress={() => chart.current?.setVisibleSegments(['returned'])}
        >
          Returned only
        </Button>
      }
    />
  );
};

export const Controlled: Story = {
  render: (args) => <WithItsOwnMiddle {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Returned only' }),
    );
    await drawn(canvasElement, 1);
    await expect(canvas.getByText('of 144 shown')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /^Returned 18/ }));
    const showAll = canvas.getByRole('button', { name: 'Show all' });
    await userEvent.click(showAll);
    await drawn(canvasElement, 3);
    await expect(canvas.getByText('orders ended')).toBeVisible();
  },
};

/** While the first data is read, with nothing to draw. */
export const Pending: Story = {
  args: { series: null, isPending: true, pendingText: 'Loading orders' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading orders')).toBeVisible();
    await expect(canvas.queryByRole('application')).toBeNull();
    await expect(canvas.queryByRole('toolbar')).toBeNull();
  },
};

/** While new data is read, the drawing stays, dimmed. */
export const Refreshing: Story = {
  args: { isPending: true, pendingText: 'Loading orders' },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await expect(canvas.queryByText('Loading orders')).toBeNull();
  },
};

/** Zeros alone are nothing to draw: never an empty ring. */
export const Empty: Story = {
  args: {
    series: {
      ...ORDERS,
      data: ORDERS.data.map((segment) => ({ ...segment, y: 0 })),
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('No orders ended this week')).toBeVisible();
    await expect(slicesIn(canvasElement)).toHaveLength(0);
    await expect(canvas.queryByText('144')).toBeNull();
  },
};

/** A failed read wins over a pending one; a failed refresh stands above the drawing. */
export const Failed: Story = {
  render: (args) => (
    <div className='flex w-[36rem] max-w-full flex-col gap-8'>
      <PieChart
        {...args}
        aria-label='No data'
        aria-labelledby={undefined}
        series={null}
        isPending
        pendingText='Loading orders'
        error='Orders could not be read.'
      />
      <PieChart {...args} error='Orders could not be refreshed.' />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Orders could not be read.')).toBeVisible();
    await expect(canvas.queryByText('Loading orders')).toBeNull();
    await drawn(canvasElement, 3);
    await expect(
      canvas.getByText('Orders could not be refreshed.'),
    ).toBeVisible();
  },
};

/**
 * In a right-to-left layout the slices still run clockwise, and Left, not Right, moves on. The
 * percentages are written in the locale.
 */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='w-[36rem] max-w-full'>
        <PieChart {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    await drawn(canvasElement, 3);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(readoutIn(canvasElement)).toHaveTextContent(/^Returned/);
    await userEvent.keyboard('{ArrowRight}');
    await expect(readoutIn(canvasElement)).toHaveTextContent(/^Delivered/);
  },
};

/** On each layer, the gaps and the words take the layer's own colors. */
export const OnEachLayer: Story = {
  render: (args) => (
    <div className='flex flex-wrap gap-6'>
      {(['canvas', 'surface', 'overlay'] as const).map((layer) => (
        <div
          key={layer}
          className={`w-[30rem] max-w-full rounded-lg p-6 ${
            {
              canvas: 'bg-canvas',
              surface: 'bg-surface',
              overlay: 'bg-overlay',
            }[layer]
          }`}
        >
          <PieChart
            {...args}
            aria-label={`On ${layer}`}
            aria-labelledby={undefined}
            layer={layer}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await drawn(canvasElement, 9);
  },
};

/** In a card, the plot takes the height the card leaves. */
export const FullHeight: Story = {
  args: { isFullHeight: true },
  render: (args) => (
    <div className='h-96 w-[36rem] max-w-full'>
      <PieChart {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    await expect(
      canvas.getByRole('application').getBoundingClientRect().height,
    ).toBeGreaterThan(280);
  },
};

/** In a narrow container a plot with a least width scrolls, and the keyboard's slice comes into view. */
export const LeastWidth: Story = {
  args: { chartMinWidth: 480 },
  render: (args) => (
    <div className='w-64'>
      <PieChart {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 3);
    const plot = canvas.getByRole('application');
    await expect(plot.getBoundingClientRect().width).toBe(480);
    await userEvent.tab();
    await waitFor(() =>
      expect(plot.parentElement?.scrollLeft).toBeGreaterThan(0),
    );
    await expect(tooltipIn(canvasElement)).toBeVisible();
    // The choice of view goes under the legend rather than over it.
    const legend = canvas.getByRole('toolbar').getBoundingClientRect();
    await expect(
      canvas.getByRole('radio', { name: 'Chart' }).getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(legend.bottom);
  },
};

/** With no tooltip a press pins nothing, and the readout still says each segment. */
export const WithoutTooltip: Story = {
  args: { hasTooltip: false },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await drawn(canvasElement, 3);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await expect(readoutIn(canvasElement)).toHaveTextContent(
      'Returned, Value 18, Percentage 13%',
    );
    await expect(tooltipIn(canvasElement)).toBeNull();
    await expect(page.queryByRole('dialog')).toBeNull();
  },
};

/** The data a refresh brings, and the buttons that bring it, for the chart's own memory. */
const Refreshed = (args: PieChartProps) => {
  const [series, setSeries] = useState<PieChartSeries | null>(ORDERS);
  const first = (y: number) => ({
    ...ORDERS,
    data: ORDERS.data.map((segment, index) =>
      index === 0 ? { ...segment, y } : segment,
    ),
  });
  return (
    <div className='w-[36rem] max-w-full'>
      <PieChart {...args} series={series} />
      {/* Each keeps the focus where it is, as a refresh does. */}
      <div onMouseDown={(event) => event.preventDefault()}>
        <button type='button' onClick={() => setSeries(null)}>
          Lose
        </button>
        <button type='button' onClick={() => setSeries(ORDERS)}>
          Restore
        </button>
        <button type='button' onClick={() => setSeries(first(40))}>
          Change
        </button>
        <button type='button' onClick={() => setSeries(first(0))}>
          Empty the first
        </button>
      </div>
    </div>
  );
};

/** A tooltip follows its slice when a refresh moves it, and does not come back once its slice went. */
export const AcrossRefreshes: Story = {
  render: (args) => <Refreshed {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const refresh = (name: string) => canvas.getByText(name).click();
    await drawn(canvasElement, 3);
    await userEvent.tab();
    await waitFor(() => expect(tooltipIn(canvasElement)).toBeVisible());
    const topOf = (element: Element | null) =>
      element?.getBoundingClientRect().top ?? 0;
    const before = topOf(tooltipIn(canvasElement));
    refresh('Change');
    await waitFor(() =>
      expect(topOf(tooltipIn(canvasElement))).not.toBe(before),
    );
    await waitFor(() =>
      expect(
        Math.abs(
          topOf(tooltipIn(canvasElement)) -
            topOf(canvasElement.querySelector('.size-px')),
        ),
      ).toBeLessThan(2),
    );

    refresh('Lose');
    await waitFor(() => expect(canvas.queryByRole('application')).toBeNull());
    refresh('Restore');
    await drawn(canvasElement, 3);
    await expect(tooltipIn(canvasElement)).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: /^Cancelled/ }));
    refresh('Lose');
    await waitFor(() => expect(canvas.queryByRole('application')).toBeNull());
    refresh('Restore');
    await drawn(canvasElement, 2);

    canvas.getByRole('application').focus();
    await userEvent.keyboard('{Home}{Enter}');
    const pinned = await page.findByRole('dialog', { name: 'Delivered' });
    await waitFor(() => expect(pinned.matches(':focus-within')).toBe(true));
    // The pinned tooltip goes along with its slice, the focus still in it.
    const pinnedTop = topOf(pinned);
    refresh('Change');
    await waitFor(() => expect(topOf(pinned)).not.toBe(pinnedTop));
    await waitFor(() =>
      expect(
        Math.abs(
          topOf(pinned.closest('[data-placement]')) -
            topOf(canvasElement.querySelector('.size-px')),
        ),
      ).toBeLessThan(3),
    );
    await expect(pinned.matches(':focus-within')).toBe(true);
    refresh('Empty the first');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
    refresh('Restore');
    await drawn(canvasElement, 2);
    await expect(page.queryByRole('dialog')).toBeNull();
  },
};

/** In a card, a legend that takes the plot's height does not come and go as a label finds room. */
export const FullHeightWithoutLegend: Story = {
  args: {
    isFullHeight: true,
    hasLegend: false,
    hasTableView: false,
    // Two labels that never meet, so only the room beside the ring decides.
    series: {
      ...ORDERS,
      data: [
        { name: 'Delivered', y: 1 },
        { name: 'Returned', y: 1 },
      ],
    },
  },
  render: (args) => (
    <div className='flex flex-wrap gap-4'>
      {Array.from({ length: 12 }, (_, index) => 200 + index * 5).map(
        (width) => (
          <div key={width} style={{ width, height: 170 }}>
            <PieChart
              {...args}
              aria-label={`${String(width)} wide`}
              aria-labelledby={undefined}
            />
          </div>
        ),
      )}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement, 24);
    let changes = 0;
    const observer = new MutationObserver((records) => {
      changes += records.length;
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    observer.observe(canvasElement, { childList: true, subtree: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    observer.disconnect();
    await expect(changes).toBe(0);
    await expect(canvas.getAllByRole('toolbar').length).toBeGreaterThan(0);
  },
};

/** Segments asked for before the data are shown once it comes; a lone description is drawn. */
const AskedEarly = (args: PieChartProps) => {
  const chart = useRef<PieChartRef>(null);
  const [series, setSeries] = useState<PieChartSeries | null>(null);
  return (
    <>
      <Button
        onPress={() => {
          chart.current?.setVisibleSegments(['returned']);
          setSeries(ORDERS);
        }}
      >
        Read
      </Button>
      <PieChart {...args} ref={chart} series={series} />
    </>
  );
};

export const AskedBeforeTheData: Story = {
  args: { innerAreaTitle: '', onVisibleSegmentsChange: fn() },
  render: (args) => <AskedEarly {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Read' }));
    await drawn(canvasElement, 1);
    await expect(slicesIn(canvasElement)).toEqual(['Returned 18 100%']);
    await expect(args.onVisibleSegmentsChange).toHaveBeenCalledWith([
      'returned',
    ]);
    await expect(canvas.getByText('orders ended')).toBeVisible();
  },
};
