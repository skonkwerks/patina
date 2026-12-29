import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/component.js';
import { Link } from '../../aria/link/component.js';
import {
  type RelativeTimeOption,
  type TimeRange,
  timeRangeBounds,
  TimeRangePicker,
} from '../timerangepicker/index.js';
import { CartesianChart } from './index.js';
import type { CartesianChartPoint, CartesianChartProps } from './types.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** The stories' clock: every series starts here, so the tests never change with the date. */
const START = Date.UTC(2026, 11, 1);

/** A repeatable sequence of numbers between 0 and 1, so the stories draw the same every time. */
const random = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
};

/** A day of hourly response times, in milliseconds, around a level, slower in the afternoon. */
const hourly = (level: number, spread: number, seed: number) => {
  const next = random(seed);
  return Array.from({ length: 24 }, (_, hour) => ({
    x: START + hour * HOUR,
    y: Math.round(
      level * (1 + 0.6 * Math.sin((hour - 6) / 4)) + next() * spread,
    ),
  }));
};

const p50 = hourly(180, 40, 1);
const p95 = hourly(420, 160, 2).map((point, index) => ({
  ...point,
  y: Math.max(point.y, (p50[index]?.y ?? 0) * 1.8),
}));

/** Milliseconds the way people say them: "850 ms", "1.2 s". */
const duration = (value: number) =>
  value < 1000
    ? `${String(Math.round(value))} ms`
    : `${(value / 1000).toFixed(1)} s`;

const meta = {
  title: 'Composites/CartesianChart',
  component: CartesianChart,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Response time',
    emptyState: 'No requests in the last 24 hours',
    xAxis: { type: 'datetime', title: 'Time (UTC)' },
    yAxis: { title: 'Response time', valueFormatter: duration },
    series: [
      { type: 'line', name: 'p50', data: p50 },
      { type: 'line', name: 'p95', data: p95 },
      { type: 'y-threshold', name: 'Target', value: 800 },
    ],
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'>
      <CartesianChart {...args} />
    </div>
  ),
} satisfies Meta<typeof CartesianChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value, or a failure naming what the story expected to find. */
const present = <T,>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`no ${what}`);
  }
  return value;
};

/** The chart's plot, which takes the focus. */
const plotOf = (canvasElement: HTMLElement) =>
  present(
    canvasElement.querySelector<HTMLElement>('[role="application"]'),
    'plot',
  );

/** The paths the plot draws a line with: those with a stroke and no fill. */
const linePaths = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll('svg path')].filter(
    (path) => path.getAttribute('fill') === 'none',
  );

/** The tooltip that follows the crosshair: inert, so the pointer and the focus pass it by. */
const hoverTooltipOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector('[inert]');

/**
 * Two lines over a day of hourly values, on a time axis in UTC, with a target across the plot,
 * named at its end with its value. The legend names each series beside its key; the y axis writes
 * its ticks with the app's formatter.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    const legend = canvas.getByRole('toolbar', { name: 'Legend' });
    await expect(legend).toHaveTextContent('p50p95Target');
    await expect(canvasElement).toHaveTextContent('Target 800 ms');
    await expect(canvasElement).toHaveTextContent('Dec 1');
  },
};

/**
 * From the keyboard: Tab reaches the plot, where the crosshair starts at the latest time; the
 * arrows move it one hour at a time, Home and End to the ends. The tooltip lists every series'
 * value there, and the live readout says the same words.
 */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    const live = present(
      plot.querySelector<HTMLElement>('[aria-live]'),
      'readout',
    );
    // Each change says the whole readout, the names with their values, not only what changed.
    await expect(live).toHaveAttribute('aria-atomic', 'true');
    await waitFor(() =>
      expect(live).toHaveTextContent('Dec 1, 2026, 11:00 PM UTC'),
    );
    await userEvent.keyboard('{Home}');
    await waitFor(() =>
      expect(live).toHaveTextContent('Dec 1, 2026, 12:00 AM UTC'),
    );
    // Each line its own, the time apart from the values and each name apart from its value.
    await expect(
      within(live).getByText('Dec 1, 2026, 12:00 AM UTC'),
    ).toBeInTheDocument();
    await expect(live).toHaveTextContent(`p50 ${duration(p50[0]?.y ?? 0)}`);
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(live).toHaveTextContent('1:00 AM'));
    await userEvent.keyboard('{Escape}');
    await expect(hoverTooltipOf(canvasElement)).toBeNull();
  },
};

/**
 * The choice of Chart and Table shows the same values as a table, in the drawing's place and at its
 * size: a row for each hour, headed by its time, and a column for each series shown, in the
 * tooltip's words. A series hidden from the legend leaves the table too. Each choice keeps its
 * words, and the one pressed says which view stands.
 */
export const TableView: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    const frame = present(plotOf(canvasElement).parentElement, 'frame');
    const before = frame.getBoundingClientRect().height;
    const view = canvas.getByRole('radiogroup', { name: 'View' });
    const chart = within(view).getByRole('radio', { name: 'Chart' });
    const table = within(view).getByRole('radio', { name: 'Table' });
    await expect(chart).toBeChecked();
    await userEvent.click(table);
    // The choices keep their words; the one pressed says which view stands.
    await expect(table).toBeChecked();
    await expect(chart).not.toBeChecked();

    const grid = canvas.getByRole('grid', { name: 'Response time' });
    await expect(
      canvas.getAllByRole('columnheader').map((each) => each.textContent),
    ).toEqual(['Time (UTC)', 'p50', 'p95', 'Target']);
    await expect(canvas.getAllByRole('row')).toHaveLength(25);
    const first = present(canvas.getAllByRole('row')[1], 'first row');
    await expect(first).toHaveTextContent(
      `Dec 1, 2026, 12:00 AM UTC${duration(p50[0]?.y ?? 0)}${duration(p95[0]?.y ?? 0)}800 ms`,
    );
    // The drawing keeps its place, unseen: the chart is the same size.
    await expect(frame.getBoundingClientRect().height).toBe(before);
    await expect(getComputedStyle(frame).visibility).toBe('hidden');

    await userEvent.click(canvas.getByRole('button', { name: 'p95' }));
    await waitFor(() =>
      expect(canvas.getAllByRole('columnheader')).toHaveLength(3),
    );

    await userEvent.click(chart);
    await expect(grid).not.toBeInTheDocument();
    await expect(getComputedStyle(frame).visibility).toBe('visible');
    await expect(chart).toBeChecked();
  },
};

/**
 * A press on the plot, or Enter or Space from the keyboard, pins the tooltip: a dialog beside the
 * crosshair, named by its time, that takes the focus, so the app's link in its footer can be
 * reached and pressed. Escape, its close button or a press outside closes it, and the focus goes
 * back to the plot with the crosshair where it was.
 */
export const PinnedTooltip: Story = {
  args: {
    tooltip: {
      footer: ({ x }) => (
        <Link href={`#requests-${String(x)}`}>See the slow requests</Link>
      ),
    },
  },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const plot = plotOf(canvasElement);
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));

    await userEvent.tab();
    await userEvent.keyboard('{Home}{Enter}');
    const dialog = await page.findByRole('dialog', {
      name: 'Dec 1, 2026, 12:00 AM UTC',
    });
    await waitFor(() => expect(dialog).toHaveFocus());
    await expect(hoverTooltipOf(canvasElement)).toBeNull();
    await userEvent.tab();
    await expect(page.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab();
    await expect(
      page.getByRole('link', { name: 'See the slow requests' }),
    ).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    // React Aria gives the focus back a frame after the dialog leaves.
    await waitFor(() => expect(plot).toHaveFocus());
    await waitFor(() =>
      expect(hoverTooltipOf(canvasElement)).toHaveTextContent('12:00 AM'),
    );

    await userEvent.click(plot);
    const pressed = await page.findByRole('dialog');
    await userEvent.click(page.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(pressed).not.toBeInTheDocument());
    await waitFor(() => expect(plot).toHaveFocus());

    // A tap moves no pointer first: it pins the x it lands nearest, the last hour at the plot's
    // end, not the first hour where the crosshair stands.
    const box = plot.getBoundingClientRect();
    await userEvent.pointer({
      keys: '[TouchA]',
      target: plot,
      coords: { clientX: box.right - 2, clientY: box.top + box.height / 2 },
    });
    const tapped = await page.findByRole('dialog', {
      name: 'Dec 1, 2026, 11:00 PM UTC',
    });
    // A press outside it closes it too.
    await userEvent.click(document.body);
    await waitFor(() => expect(tapped).not.toBeInTheDocument());
  },
};

/** A legend item hides its series, and the y axis fits what is left. */
export const LegendToggles: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    const p95Item = canvas.getByRole('button', { name: 'p95' });
    await expect(p95Item).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(p95Item);
    await expect(p95Item).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(1));

    // With every series hidden, the drawing's place says so, and the legend shows one again.
    await userEvent.click(canvas.getByRole('button', { name: 'p50' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Target' }));
    await expect(
      canvas.getByText('Every series is hidden. Show one from the legend.'),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'p50' }));
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(1));

    // The legend is a toolbar: the arrows move between its items.
    await expect(
      canvas.getByRole('toolbar', { name: 'Legend' }),
    ).toBeInTheDocument();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'p50' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(p95Item).toHaveFocus();
  },
};

/**
 * A band from the 50th to the 95th percentile, drawn lightly behind their lines and linked to the
 * p50 line, so it has no legend item of its own and hides with it.
 */
export const Band: Story = {
  args: {
    series: [
      {
        type: 'arearange',
        name: 'p50 to p95',
        linkedTo: 'p50',
        data: p50.map((point, index) => ({
          x: point.x,
          low: point.y,
          high: p95[index]?.y ?? null,
        })),
      },
      { type: 'line', id: 'p50', name: 'p50', data: p50 },
      { type: 'line', name: 'p95', data: p95, dashStyle: 'Dash' },
    ],
  },
  play: async ({ canvas }) => {
    const legend = canvas.getByRole('toolbar', { name: 'Legend' });
    await expect(legend).toHaveTextContent('p50p95');
    await expect(legend).not.toHaveTextContent('p50 to p95');
  },
};

const gappy: CartesianChartPoint[] = p50.map((point, index) =>
  [5, 6, 7, 9, 11, 12].includes(index) ? { x: point.x, y: null } : point,
);

/**
 * A gap in the data breaks the line; it is never drawn as zero, which would read as a fast
 * response. A value between two gaps is drawn as a dot, as is a series of one point.
 */
export const Gaps: Story = {
  args: { series: [{ type: 'line', name: 'p50', data: gappy }] },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(1));
    const path =
      present(linePaths(canvasElement)[0], 'line').getAttribute('d') ?? '';
    // Four runs: the hours before the first gap, the two lone hours, and the hours after.
    await expect(path.split('M')).toHaveLength(5);
    await expect(canvasElement.querySelectorAll('svg circle')).toHaveLength(2);
  },
};

/** Columns of orders per day: each a thin mark with a rounded end, never filling its day. */
export const Columns: Story = {
  args: {
    'aria-label': 'Orders',
    xAxis: { type: 'datetime' },
    yAxis: { title: 'Orders' },
    series: [
      {
        type: 'column',
        name: 'Orders',
        data: Array.from({ length: 14 }, (_, day) => ({
          x: START + day * DAY,
          y: 40 + ((day * 37) % 50),
        })),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('svg path[fill^="var"]'),
      ).toHaveLength(14),
    );
    for (const column of canvasElement.querySelectorAll(
      'svg path[fill^="var"]',
    )) {
      await expect(column.getBoundingClientRect().width).toBeLessThanOrEqual(
        24.5,
      );
    }
  },
};

/**
 * A logarithmic y axis: a target of 50 ms and values of seconds both stand clear of the floor, each
 * power of ten as tall as the next.
 */
export const Logarithmic: Story = {
  args: {
    yAxis: {
      title: 'Response time',
      type: 'logarithmic',
      valueFormatter: duration,
    },
    series: [
      {
        type: 'line',
        name: 'p95',
        data: p95.map((point) => ({ ...point, y: point.y * 6 })),
      },
      { type: 'y-threshold', name: 'Target', value: 50 },
    ],
  },
};

const uptime = Array.from({ length: 30 }, (_, day) => ({
  x: START + day * DAY,
  y: [4, 11, 12, 23].includes(day)
    ? 97.8 + (day % 3) * 0.4
    : 99.4 + ((day * 7) % 6) / 10,
}));

/**
 * A percentage on an axis from 90% to 100%, so the gap between 98% and 99% shows, with the days
 * under the target drawn in the error color through a zone along the y axis, and the day still in
 * progress dashed through a zone along the x axis.
 */
export const ZonesAndTarget: Story = {
  args: {
    'aria-label': 'Uptime',
    yAxis: {
      title: 'Uptime',
      min: 96,
      max: 100,
      valueFormatter: (value) => `${value.toFixed(1)}%`,
    },
    series: [
      {
        type: 'line',
        name: 'Uptime',
        data: uptime,
        zoneAxis: 'y',
        zones: [{ value: 99, color: 'var(--patina-clr-error)' }],
      },
      { type: 'y-threshold', name: 'Target', value: 99 },
    ],
  },
};

/** The bucket still in progress, dashed through a zone along the x axis. */
export const InProgress: Story = {
  args: {
    series: [
      {
        type: 'line',
        name: 'p50',
        data: p50,
        zones: [{ value: START + 22 * HOUR }, { dashStyle: 'Dash' }],
      },
    ],
  },
};

/** Categories along the x axis, a column each. */
export const Categories: Story = {
  args: {
    'aria-label': 'Orders by region',
    xAxis: { type: 'category', categories: ['North', 'East', 'South', 'West'] },
    yAxis: { title: 'Orders' },
    series: [
      { type: 'column', name: 'Online', data: [42, 31, 55, 23] },
      { type: 'column', name: 'In store', data: [18, 26, 12, 30] },
    ],
  },
};

/** The story's clock: a day after the samples end, so the last 12 hours hold none of them. */
const SAMPLE_NOW = START + 2 * DAY;
const SLOT_RANGES: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '12h', amount: 12, unit: 'hour' },
  { type: 'relative', key: '30h', amount: 30, unit: 'hour' },
  { type: 'relative', key: '48h', amount: 48, unit: 'hour' },
];

/** The chart with a time range in its filter slot, the page keeping the points in the range. */
const ChartWithARange = (args: CartesianChartProps) => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '48h',
    amount: 48,
    unit: 'hour',
  });
  const bounds =
    range === null
      ? undefined
      : timeRangeBounds(range, { timeZone: 'UTC', now: SAMPLE_NOW });
  const inRange = (points: typeof p50) =>
    bounds === undefined
      ? points
      : points.filter(({ x }) => x >= bounds.start && x <= bounds.end);
  return (
    <div className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'>
      <CartesianChart
        {...args}
        filter={{
          additionalFilters: (
            <TimeRangePicker
              aria-label='Time range'
              value={range}
              onChange={setRange}
              relativeOptions={SLOT_RANGES}
              className='w-64'
            />
          ),
        }}
        series={[
          { type: 'line', name: 'p50', data: inRange(p50) },
          { type: 'line', name: 'p95', data: inRange(p95) },
        ]}
        xAxis={{
          type: 'datetime',
          title: 'Time (UTC)',
          min: bounds?.start,
          max: bounds?.end,
        }}
      />
    </div>
  );
};

/**
 * A time range in the filter slot: in the chart's top row, above the plot and read before it. The
 * page draws the points in the range, and the filter stays in the empty state, so a range with
 * nothing in it can be changed back.
 */
export const FilterSlot: Story = {
  render: (args) => <ChartWithARange {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /^Time range/ });
    const plot = canvas.getByRole('application', { name: 'Response time' });
    const root = present(plot.closest('[tabindex="-1"]'), 'chart root');
    await expect(root).toContainElement(trigger);
    await expect(trigger.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      plot.getBoundingClientRect().top,
    );
    await expect(
      trigger.compareDocumentPosition(plot) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const choose = async (name: string) => {
      await userEvent.click(
        canvas.getByRole('button', { name: /^Time range/ }),
      );
      await userEvent.click(page.getByRole('radio', { name }));
      await userEvent.click(page.getByRole('button', { name: 'Apply' }));
      // The focus goes back to the picker, even when the range changes the chart's parts.
      await waitFor(() =>
        expect(
          canvas.getByRole('button', { name: /^Time range/ }),
        ).toHaveFocus(),
      );
    };
    // The clock stands at midnight two days after the samples begin, so the last 30 hours reach
    // back to 6 PM on their day: its last 6 hours, under the header row.
    await choose('Last 30 hours');
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    await expect(
      within(canvas.getByRole('grid', { name: 'Response time' })).getAllByRole(
        'row',
      ),
    ).toHaveLength(7);

    await choose('Last 12 hours');
    await expect(
      canvas.getByText('No requests in the last 24 hours'),
    ).toBeVisible();
    await expect(canvas.queryByRole('application')).toBeNull();
    await choose('Last 48 hours');
    await expect(
      canvas.getByRole('button', { name: 'Time range Last 48 hours' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('grid', { name: 'Response time' }),
    ).toBeVisible();
  },
};

/**
 * Two series with nothing read yet, for the states in the plot's place: two, so the legend they
 * would have is what the states leave out.
 */
const nothingRead: CartesianChartProps['series'] = [
  { type: 'line', name: 'p50', data: [] },
  { type: 'line', name: 'p99', data: [] },
];

/** While the first data is read, the chart keeps its size and says so beside a spinner. */
export const Pending: Story = {
  args: {
    series: nothingRead,
    isPending: true,
    pendingText: 'Loading response times',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading response times')).toBeVisible();
  },
};

/** While new data is read, the chart keeps its drawing, dimmed, so the page does not jump. */
export const Refreshing: Story = {
  args: { isPending: true, pendingText: 'Loading response times' },
};

/**
 * With nothing to draw, the chart says so in the app's words, with no legend and no table to
 * offer. An `error` of `false`, as `isError && <LoadFailure />` gives, is no failure.
 */
export const Empty: Story = {
  args: { series: nothingRead, error: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('No requests in the last 24 hours'),
    ).toBeVisible();
    await expect(canvas.queryByRole('toolbar', { name: 'Legend' })).toBeNull();
    await expect(canvas.queryByRole('radiogroup', { name: 'View' })).toBeNull();
  },
};

/** When the first read failed, the app's notice stands in the plot's place. */
export const Failed: Story = {
  args: {
    series: nothingRead,
    error: 'The response times could not be read.',
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('The response times could not be read.'),
    ).toBeVisible();
    await expect(
      canvas.queryByText('No requests in the last 24 hours'),
    ).toBeNull();
    await expect(canvas.queryByRole('toolbar', { name: 'Legend' })).toBeNull();
  },
};

/**
 * A refresh failed after data was read: the drawing stays as last read, with the legend and the
 * view's choice, and the app's notice stands above it.
 */
export const FailedRefresh: Story = {
  args: { error: 'The response times could not be refreshed.' },
  play: async ({ canvas, canvasElement }) => {
    const notice = canvas.getByText(
      'The response times could not be refreshed.',
    );
    await expect(notice).toBeVisible();
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await expect(
      canvas.getByRole('toolbar', { name: 'Legend' }),
    ).toBeInTheDocument();
    const plot = plotOf(canvasElement);
    // Above the drawing, in the reading order and on the screen.
    await expect(
      notice.compareDocumentPosition(plot) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    await expect(notice.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      plot.getBoundingClientRect().top,
    );
  },
};

/**
 * Right to left: time runs from the right, the y axis stands on the right, and the arrows follow.
 */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div
        dir='rtl'
        className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'
      >
        <CartesianChart {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    /** Where the crosshair stands across the plot, in pixels from its left: the line up it. */
    const crosshairAt = () =>
      Number(
        present(
          [...canvasElement.querySelectorAll('line[class*="crispEdges"]')].find(
            (line) => line.getAttribute('x1') === line.getAttribute('x2'),
          ),
          'crosshair',
        ).getAttribute('x1'),
      );
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    // The newest hour, at the left end.
    const newest = crosshairAt();
    await userEvent.keyboard('{ArrowRight}');
    // The arrow to the right moves back in time, toward the right.
    await waitFor(() => expect(crosshairAt()).toBeGreaterThan(newest));
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(crosshairAt()).toBe(newest));
    await userEvent.keyboard('{Home}');
    // Home is the oldest hour, at the right end.
    await waitFor(() =>
      expect(crosshairAt()).toBeGreaterThan(plot.clientWidth / 2),
    );
    // The target's label is laid out right to left, so its words keep their order, and it stays
    // inside the plot, at its left end, where time ends.
    const label = present(
      [...canvasElement.querySelectorAll('svg text')].find((text) =>
        text.textContent.startsWith('Target'),
      ),
      'target label',
    );
    await expect(label).toHaveAttribute('direction', 'rtl');
    const plotBox = plot.getBoundingClientRect();
    const labelBox = label.getBoundingClientRect();
    await expect(labelBox.left).toBeGreaterThanOrEqual(plotBox.left - 1);
    await expect(labelBox.right).toBeLessThan(plotBox.left + plotBox.width / 2);
  },
};

/** On the page's background and in an overlay, the chart takes that layer's colors. */
export const OnEachLayer: Story = {
  render: (args) => (
    <div className='flex flex-col gap-6'>
      <div className='bg-canvas w-[44rem] max-w-full p-6'>
        <CartesianChart {...args} layer='canvas' />
      </div>
      <div className='bg-overlay border-overlay-border w-[44rem] max-w-full rounded-lg border p-6'>
        <CartesianChart {...args} layer='overlay' />
      </div>
    </div>
  ),
};

/** Eight services, a series for each of the palette's colors. */
const SERVICES = [
  'Search',
  'Checkout',
  'Cart',
  'Sign-in',
  'Catalog',
  'Images',
  'Reviews',
  'Shipping',
];

/** The color a token's `--patina-clr-*` variable draws where `element` stands, as computed. */
const tokenColorIn = (element: Element, variable: string) => {
  const probe = document.createElement('span');
  probe.style.color = `var(${variable})`;
  element.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

/**
 * Eight series take the palette's eight colors in order. In a part of the page in another theme,
 * here Nord on a Catppuccin page, the chart takes that theme's palette, not the page's.
 */
export const InAnotherTheme: Story = {
  args: {
    series: SERVICES.map((name, index) => ({
      type: 'line',
      name,
      data: hourly(120 + index * 40, 30, index + 10),
    })),
  },
  render: (args) => (
    <div
      data-patina-theme='nord'
      className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'
    >
      <CartesianChart {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(8));
    const part = present(
      canvasElement.querySelector('[data-patina-theme="nord"]'),
      'part in another theme',
    );
    await expect(document.documentElement.dataset.patinaTheme).not.toBe('nord');
    for (const [index, path] of linePaths(canvasElement).entries()) {
      const variable = `--patina-clr-chart-${String(index + 1)}`;
      const stroke = getComputedStyle(path).stroke;
      await expect(stroke, variable).toBe(tokenColorIn(part, variable));
      await expect(stroke, `${variable} on the page`).not.toBe(
        tokenColorIn(document.body, variable),
      );
    }
  },
};

/** In a dashboard card of a set height, the plot takes what the axes and the legend leave. */
export const FullHeight: Story = {
  render: (args) => (
    <div className='bg-surface border-surface-border h-80 w-[30rem] max-w-full rounded-lg border p-4'>
      <CartesianChart {...args} isFullHeight />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = present(canvasElement.querySelector('.h-80'), 'card');
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await expect(card.scrollHeight).toBeLessThanOrEqual(card.clientHeight + 1);
  },
};

/**
 * The readout says words alone: where the app's tooltip gives a row's name as a link, the readout
 * says the series' name, so no control in it takes the focus unseen. (The tooltip beside the
 * crosshair holds the link, but it is inert.)
 */
export const ReadoutInWords: Story = {
  args: {
    tooltip: {
      point: ({ item }) => ({
        key: <Link href='#series'>{item.series.name}</Link>,
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    const live = present(
      plot.querySelector<HTMLElement>('[aria-live]'),
      'readout',
    );
    await waitFor(() =>
      expect(live).toHaveTextContent(`p50 ${duration(p50[0]?.y ?? 0)}`),
    );
    await expect(within(live).queryByRole('link')).toBeNull();
  },
};

/** A series added after the day was read: a p99 line. */
const P99: CartesianChartProps['series'][number] = {
  type: 'line',
  name: 'p99',
  data: hourly(700, 200, 3),
};

/**
 * A chart whose series a read outside it replaces, as a refresh does: with nothing, with the day
 * again, or with a series more.
 */
const ReadAgain = (args: CartesianChartProps) => {
  const [series, setSeries] = useState(args.series);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'>
        <CartesianChart {...args} series={series} />
      </div>
      <div className='flex gap-2'>
        <Button onPress={() => setSeries(nothingRead)}>Read nothing</Button>
        <Button onPress={() => setSeries(args.series)}>Read the day</Button>
        <Button onPress={() => setSeries([...args.series, P99])}>
          Read p99 too
        </Button>
      </div>
    </div>
  );
};

/**
 * A read that comes back empty takes away what held the focus: the plot, which has nothing left
 * to move through, or a legend item. The focus never falls to the page: the chart takes it.
 */
export const FocusStaysWhenTheDataGoes: Story = {
  render: (args) => <ReadAgain {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const press = (name: string) => {
      canvas.getByRole('button', { name }).click();
    };
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    const plot = plotOf(canvasElement);
    const chart = present(
      plot.closest<HTMLElement>('[tabindex="-1"]'),
      'chart',
    );
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    press('Read nothing');
    await waitFor(() =>
      expect(
        canvas.getByText('No requests in the last 24 hours'),
      ).toBeVisible(),
    );
    await expect(chart).toHaveFocus();

    press('Read the day');
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    const item = canvas.getByRole('button', { name: 'p50' });
    item.focus();
    press('Read nothing');
    await waitFor(() => expect(item).not.toBeInTheDocument());
    await expect(chart).toHaveFocus();
  },
};

/**
 * A series that comes after a legend item was hidden shows: the chart keeps the series hidden, not
 * those shown.
 */
export const SeriesThatComeLater: Story = {
  render: (args) => <ReadAgain {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await userEvent.click(canvas.getByRole('button', { name: 'p95' }));
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(1));
    canvas.getByRole('button', { name: 'Read p99 too' }).click();
    const p99 = await canvas.findByRole('button', { name: 'p99' });
    await expect(p99).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(2));
    await expect(canvas.getByRole('button', { name: 'p95' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  },
};

/** A deploy at 6:20 AM, between two hours. */
const DEPLOY = START + 6 * HOUR + 20 * 60 * 1000;

/**
 * Thresholds in their own style: a limit in the error color and solid, and a deploy up the plot at
 * its time, dashed as a threshold is by default. The deploy marks a place, not a value: the
 * tooltip, the readout and the table name it at the hour it stands nearest, with its time.
 */
export const ThresholdsOfTheirOwn: Story = {
  args: {
    series: [
      { type: 'line', name: 'p50', data: p50 },
      {
        type: 'y-threshold',
        name: 'Limit',
        value: 900,
        color: 'var(--patina-clr-error)',
        dashStyle: 'Solid',
      },
      { type: 'x-threshold', name: 'Deploy', value: DEPLOY },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(linePaths(canvasElement)).toHaveLength(1));
    const plot = plotOf(canvasElement);
    // The plot's lines, not the legend keys', which take the same colors.
    const lines = [...plot.querySelectorAll('svg line')];
    const limit = present(
      lines.find(
        (line) => line.getAttribute('stroke') === 'var(--patina-clr-error)',
      ),
      'limit line',
    );
    await expect(limit).not.toHaveAttribute('stroke-dasharray');
    const deploy = present(
      lines.find(
        (line) =>
          line.getAttribute('x1') === line.getAttribute('x2') &&
          line.getAttribute('stroke') === 'currentColor',
      ),
      'deploy line',
    );
    await expect(deploy).toHaveAttribute('stroke-dasharray');

    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    for (let hour = 0; hour < 6; hour += 1) {
      await userEvent.keyboard('{ArrowRight}');
    }
    const live = present(
      plot.querySelector<HTMLElement>('[aria-live]'),
      'readout',
    );
    await waitFor(() =>
      expect(live).toHaveTextContent('Deploy Dec 1, 2026, 6:20 AM UTC'),
    );
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(live).toHaveTextContent('7:00 AM'));
    await expect(live).not.toHaveTextContent('Deploy');

    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    await expect(
      canvas.getAllByRole('columnheader').map((each) => each.textContent),
    ).toEqual(['Time (UTC)', 'p50', 'Limit', 'Deploy']);
    const rows = canvas.getAllByRole('row');
    await expect(rows[7]).toHaveTextContent('Dec 1, 2026, 6:20 AM UTC');
    await expect(rows[8]).not.toHaveTextContent('6:20 AM');
  },
};

/** A series may be named anything, "x" too: its column is its own beside the x column. */
export const ASeriesNamedX: Story = {
  args: { series: [{ type: 'line', name: 'x', data: p50 }] },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    await expect(
      canvas.getAllByRole('columnheader').map((each) => each.textContent),
    ).toEqual(['Time (UTC)', 'x']);
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent(
      `Dec 1, 2026, 12:00 AM UTC${duration(p50[0]?.y ?? 0)}`,
    );
  },
};
