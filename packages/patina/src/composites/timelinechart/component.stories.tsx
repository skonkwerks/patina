import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/component.js';
import { contrastRatio } from '../../internal/contrast.testing.js';
import { Board, BoardItem } from '../board/index.js';
import { LoadFailure } from '../loadstatus/failure.js';
import { BUILT_IN_THEMES } from '../themepicker/index.js';
import { TimelineChart } from './index.js';
import type {
  TimelineChartRef,
  TimelineChartSeries,
  TimelineChartSpan,
} from './types.js';

const START = Date.UTC(2026, 11, 28, 14);
const MINUTE = 60_000;
/** A time so many minutes after 2 PM. */
const at = (minutes: number) => START + minutes * MINUTE;
const NOW = at(60);

const RUNS: readonly TimelineChartSeries[] = [
  {
    type: 'span',
    id: 'import',
    name: 'Import orders',
    data: [
      {
        id: 'import-1',
        name: 'Import orders',
        description: '#101',
        start: at(2),
        end: at(10),
        ticks: [
          { at: at(4), name: 'Downloaded' },
          { at: at(8), name: 'Checked' },
        ],
      },
      {
        id: 'import-2',
        name: 'Import orders',
        description: '#102',
        start: at(32),
        end: at(47),
        status: { name: 'Failed', tone: 'error' },
      },
    ],
  },
  {
    type: 'span',
    id: 'search',
    name: 'Rebuild search',
    data: [
      {
        id: 'search-1',
        name: 'Rebuild search',
        description: '#55',
        start: at(12),
        end: at(20),
      },
      {
        id: 'search-2',
        name: 'Rebuild search',
        description: '#56',
        start: at(50),
        end: null,
        ticks: [{ at: at(54) }],
      },
    ],
  },
  {
    type: 'event',
    id: 'releases',
    name: 'Releases',
    data: [
      { at: at(15), name: 'Version 4.1' },
      { at: at(15), name: 'Version 4.1 on phones' },
      { at: at(48), name: 'Version 4.2' },
    ],
  },
  { type: 'x-threshold', id: 'cutoff', name: 'Cutoff', value: at(30) },
];

const meta = {
  title: 'Composites/TimelineChart',
  component: TimelineChart,
  args: {
    'aria-label': 'Runs over time',
    series: RUNS,
    eventsTitle: 'Releases',
    now: NOW,
    emptyState: 'No runs in this range',
    rowsTitle: 'Run',
    durationTitle: 'Took',
  },
  decorators: [
    (Story) => (
      <div className='bg-surface text-surface-foreground w-[800px] max-w-full p-4'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimelineChart>;

export default meta;

// The component's own props, since `meta`'s are one kind of selection alone.
type Story = StoryObj<typeof TimelineChart>;
type Canvas = Parameters<NonNullable<Story['play']>>[0]['canvas'];

const plotOf = async (canvas: Canvas) => {
  const plot = await canvas.findByRole('application', {
    name: 'Runs over time',
  });
  await waitFor(() => expect(plot.querySelector('svg')).not.toBeNull());
  return plot;
};
const readout = (plot: HTMLElement) =>
  plot.querySelector('[aria-live]')?.textContent ?? '';
/** A row's place in the window, by a share of the plot's width. */
const over = (plot: HTMLElement, band: number, share: number) => {
  const box = plot.getBoundingClientRect();
  return {
    clientX: box.left + box.width * share,
    clientY: box.top + band * 32 + 16,
  };
};
/** The middle of what a selector finds in the plot. */
const middleOf = (plot: HTMLElement, selector: string) => {
  const box = plot.querySelector(selector)?.getBoundingClientRect();
  if (box === undefined) {
    throw new Error(`Nothing in the plot for ${selector}.`);
  }
  return {
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2,
  };
};
const hover = (plot: HTMLElement, coords: object) =>
  userEvent.pointer({ target: plot, coords });
const press = (plot: HTMLElement, coords: object) =>
  userEvent.pointer([
    { target: plot, coords },
    { keys: '[MouseLeft]', target: plot, coords },
  ]);
const tooltipWith = async (text: string) =>
  within(document.body).findByText(
    (_, element) =>
      element?.matches('[inert]') === true &&
      element.textContent.includes(text),
  );

/** Rows in series order, an open one, one that failed, releases and a cutoff. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await expect(plot.querySelectorAll('[data-row]')).toHaveLength(4);
    await expect(
      within(plot).getByRole('img', {
        name: /^Import orders #102, Start .*2:32:00 PM UTC, End .*, Duration 15 min, Status Failed$/,
      }),
    ).toHaveAttribute('aria-roledescription', 'span');
    await expect(
      within(plot).getByRole('img', {
        name: /^Rebuild search #56, Start [^+]*End Open, Duration 10 min so far$/,
      }),
    ).toBeInTheDocument();
    // The names are the eye's alone, and a chart that selects nothing has no list.
    await expect(canvas.queryByRole('grid')).toBeNull();
  },
};

/** The pointer finds a step within a few pixels of it, else the row's bar; an event at any distance. */
export const Pointing: Story = {
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await hover(plot, over(plot, 1, 0.9));
    await expect(await tooltipWith('Import orders #101')).toHaveTextContent(
      'Duration 8 min',
    );
    await expect(plot.querySelector('[data-reached=span]')).not.toBeNull();
    const step = within(plot).getByRole('img', { name: /Downloaded/ });
    const box = step.getBoundingClientRect();
    await hover(plot, {
      clientX: box.left + box.width / 2 + 3,
      clientY: box.top + 2,
    });
    await expect(await tooltipWith('Downloaded')).toHaveTextContent('+2 min');
    await hover(plot, over(plot, 0, 0.1));
    await expect(await tooltipWith('Version 4.1')).toHaveTextContent(
      'Version 4.1 on phones',
    );
    await userEvent.pointer({ target: document.body });
  },
};

/** A press pins the tooltip, which takes the focus; closing it gives the focus back to the plot. */
export const PressToPin: Story = {
  args: {
    tooltip: { footer: () => <Button size='sm'>Open the log</Button> },
  },
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await press(plot, over(plot, 2, 0.75));
    const dialog = await within(document.body).findByRole('dialog', {
      name: 'Import orders #102',
    });
    await expect(
      within(dialog).getByRole('button', { name: 'Open the log' }),
    ).toBeVisible();
    // It stands where the press was, near the bar's end, not its middle.
    const { left, width } = plot.getBoundingClientRect();
    const box = dialog.getBoundingClientRect();
    await expect(
      Math.abs(box.left + box.width / 2 - (left + width * 0.75)),
    ).toBeLessThan(4);
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(within(document.body).queryByRole('dialog')).toBeNull(),
    );
    await waitFor(() => expect(plot).toHaveFocus());
    await expect(plot.querySelector('[data-reached=span]')).not.toBeNull();
  },
};

/** From the keyboard: the newest row first, rows with Up and Down, along one with Left and Right. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await waitFor(() => expect(readout(plot)).toMatch(/^Rebuild search #56/));
    await userEvent.keyboard('{ArrowRight}');
    await expect(readout(plot)).toMatch(/^Rebuild search #56, \+4 min, Start/);
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    await expect(readout(plot)).toMatch(/2:15:00 PM UTC, Version 4\.1 /);
    await userEvent.keyboard('{ArrowRight}');
    await expect(readout(plot)).toMatch(/Cutoff/);
    await userEvent.keyboard('{ArrowDown}');
    await expect(readout(plot)).toMatch(/^Import orders #101/);
    // The pointer passing over leaves the keyboard where it was.
    await userEvent
      .setup()
      .pointer([
        { target: plot, coords: over(plot, 4, 0.9) },
        { target: document.body },
      ]);
    await userEvent.keyboard('{Enter}');
    await within(document.body).findByRole('dialog', {
      name: 'Import orders #101',
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(plot).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(plot.querySelector('[data-reached]')).toBeNull(),
    );
  },
};

const single = {
  selectionMode: 'single',
  rowsLabel: 'Runs',
} as const;

/** With `selectionMode`, a press on a row selects it, from its bar, its name or its duration. */
export const Selection: Story = {
  args: { ...single, onSelectionChange: fn() },
  play: async ({ args, canvas }) => {
    const plot = await plotOf(canvas);
    const list = canvas.getByRole('grid', { name: 'Runs' });
    const row = (name: string) =>
      within(list).getByRole('row', { name: new RegExp(`^${name} `) });
    await press(plot, over(plot, 2, 0.6));
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      new Set(['import-2']),
    );
    await expect(row('Import orders #102')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(within(document.body).queryByRole('dialog')).toBeNull();
    await userEvent.click(row('Rebuild search #55'));
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      new Set(['search-1']),
    );
    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: canvas.getByText('15 min'),
      coords: over(plot, 2, 0),
    });
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      new Set(['import-2']),
    );
    // Pressed again, it is cleared, and an event still pins.
    await press(plot, over(plot, 2, 0.6));
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(new Set());
    await press(plot, over(plot, 0, 0.8));
    await within(document.body).findByRole('dialog');
    await userEvent.keyboard('{Escape}');
  },
};

/** The names are a list of their own; the plot then starts on the row selected, and says so. */
export const SelectionByKeyboard: Story = {
  args: { ...single, onSelectionChange: fn(), disallowEmptySelection: true },
  play: async ({ args, canvas }) => {
    const plot = await plotOf(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      new Set(['import-2']),
    );
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await waitFor(() =>
      expect(readout(plot)).toMatch(/^Import orders #102.*selected$/),
    );
    await userEvent.keyboard('{ArrowDown}');
    await expect(readout(plot)).toMatch(/^Rebuild search #55.*8 min$/);
    await userEvent.keyboard(' ');
    await expect(readout(plot)).toMatch(/selected$/);
    // It stays, pressed again or after Escape.
    await userEvent.keyboard(' {Escape}');
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      new Set(['search-1']),
    );
  },
};

const Held = ({
  onChange,
}: Readonly<{ onChange?: (keys: ReadonlySet<string>) => void }>) => {
  const [keys, setKeys] = useState<readonly string[]>(['search-1']);
  return (
    <TimelineChart
      {...single}
      aria-label='Runs over time'
      series={RUNS}
      eventsTitle='Releases'
      now={NOW}
      emptyState='No runs'
      selectedKeys={keys}
      onSelectionChange={(next) => {
        setKeys([...next]);
        onChange?.(next);
      }}
    />
  );
};

/** The app holds the row selected, which the table selects too. */
export const SelectionInTable: Story = {
  render: () => <Held />,
  play: async ({ canvas }) => {
    await plotOf(canvas);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const table = await canvas.findByRole('grid', { name: 'Runs' });
    const row = (name: RegExp) => within(table).getByRole('row', { name });
    await expect(row(/#55/)).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(row(/#102/)).getByText('Failed'));
    await expect(row(/#102/)).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('radio', { name: 'Chart' }));
    await expect(
      canvas.getByRole('row', { name: 'Import orders #102 15 min Failed' }),
    ).toHaveAttribute('aria-selected', 'true');
  },
};

/** The same as two tables: the rows with their steps, and the releases. */
export const AsTables: Story = {
  args: { target: { after: 10 * MINUTE } },
  play: async ({ canvas }) => {
    await plotOf(canvas);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const [rows, events] = await canvas.findAllByRole('grid');
    if (rows === undefined || events === undefined) {
      throw new Error('Two tables are expected.');
    }
    await expect(
      within(rows).getByRole('row', { name: /#101/ }),
    ).toHaveTextContent(/Downloaded \+2 min.*Checked \+6 min/);
    await expect(
      within(rows).getByRole('row', { name: /#102/ }),
    ).toHaveTextContent('10 min, over the 10 min target');
    await expect(within(events).getAllByRole('row')).toHaveLength(5);
    await expect(
      within(events).getByRole('row', { name: 'Cutoff' }),
    ).toHaveTextContent('No data');
  },
};

/** A target marks each row, and a row that took longer says so. */
export const Target: Story = {
  args: { target: { after: 10 * MINUTE, name: 'Goal' } },
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await expect(
      within(plot).getByRole('img', {
        name: /Goal 10 min, over the 10 min target$/,
      }),
    ).toHaveAccessibleName(/#102/);
    await expect(
      within(plot).getByRole('img', { name: /#101, Start.*Goal 10 min$/ }),
    ).toBeInTheDocument();
  },
};

/** Rows of every series by when they started. */
export const ByStart: Story = {
  args: { rowOrder: 'start' },
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await expect(
      [...plot.querySelectorAll('[data-row]')].map((row) =>
        row.getAttribute('data-row'),
      ),
    ).toEqual(['import-1', 'search-1', 'import-2', 'search-2']);
  },
};

/** The legend hides a series, whose rows then take no room; with none left, the plot says so. */
export const Legend: Story = {
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    const item = (name: string) => canvas.getByRole('button', { name });
    await userEvent.click(item('Import orders'));
    await expect(plot.querySelectorAll('[data-row]')).toHaveLength(2);
    for (const name of ['Rebuild search', 'Releases', 'Cutoff']) {
      await userEvent.click(item(name));
    }
    await expect(
      await canvas.findByText(
        'Every series is hidden. Show one to see the chart.',
      ),
    ).toBeVisible();
    await userEvent.click(item('Import orders'));
    await expect(
      (await plotOf(canvas)).querySelectorAll('[data-row]'),
    ).toHaveLength(2);
  },
};

/** The filters stand over the chart: the app's own, and the list of series. */
export const Filters: Story = {
  args: {
    filter: {
      seriesFilter: true,
      additionalFilters: <Button size='sm'>Last hour</Button>,
    },
  },
  play: async ({ canvas }) => {
    await plotOf(canvas);
    await expect(
      canvas.getByRole('button', { name: 'Last hour' }),
    ).toBeVisible();
  },
};

/** A drag zooms into the times it covers, and only the rows in them are drawn. */
export const ZoomByDrag: Story = {
  args: {
    isZoomable: true,
    onZoomRangeChange: fn(),
    ...single,
    onSelectionChange: fn(),
  },
  play: async ({ args, canvas }) => {
    const plot = await plotOf(canvas);
    // One user throughout, so the button is still down as the pointer moves.
    const user = userEvent.setup();
    await user.pointer([
      { keys: '[MouseLeft>]', target: plot, coords: over(plot, 1, 0.02) },
      { target: plot, coords: over(plot, 1, 0.35) },
    ]);
    await waitFor(() =>
      expect(plot.querySelector('[data-zoomband]')).not.toBeNull(),
    );
    await user.pointer({
      keys: '[/MouseLeft]',
      target: plot,
      coords: over(plot, 1, 0.35),
    });
    await expect(args.onZoomRangeChange).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-row]')).toHaveLength(2),
    );
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset zoom' }));
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-row]')).toHaveLength(4),
    );
  },
};

/** The same from the keyboard: Zoom, then Enter at each end. */
export const ZoomByKeyboard: Story = {
  args: { isZoomable: true, onZoomRangeChange: fn() },
  play: async ({ args, canvas }) => {
    const plot = await plotOf(canvas);
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom' }));
    await waitFor(() => expect(plot).toHaveFocus());
    await userEvent.keyboard('{Control>}{Home}{/Control}{ArrowDown}{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('2:02:00 PM');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onZoomRangeChange).toHaveBeenCalledWith({
      x: { startValue: at(2), endValue: at(32) },
    });
    // The rows that touch the range: those that end in it, start in it, and start at its end.
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-row]')).toHaveLength(3),
    );
  },
};

const RangeKeyed = () => {
  const [range, setRange] = useState(60);
  const chartRef = useRef<TimelineChartRef>(null);
  return (
    <>
      <Button onPress={() => setRange(50)}>Last 50 minutes</Button>
      <TimelineChart
        ref={chartRef}
        aria-label='Runs over time'
        series={RUNS}
        eventsTitle='Releases'
        now={NOW}
        emptyState='No runs'
        isZoomable
        rangeKey={String(range)}
        xAxis={{ min: at(60 - range), max: NOW }}
      />
      <Button onPress={() => chartRef.current?.enterZoomMode()}>
        Choose a range
      </Button>
    </>
  );
};

/** Another range chosen by the app ends the zoom into the last, without a word. */
export const RangeKey: Story = {
  render: () => <RangeKeyed />,
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose a range' }),
    );
    await press(plot, over(plot, 1, 0.05));
    await press(plot, over(plot, 1, 0.3));
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-row]')).toHaveLength(2),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Last 50 minutes' }),
    );
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-row]')).toHaveLength(4),
    );
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

/** A range with nothing in it says so, and how to leave it. */
export const EmptyZoom: Story = {
  args: {
    isZoomable: true,
    // The cutoff is in it, which alone is nothing to see.
    zoomRange: { x: { startValue: at(21), endValue: at(31) } },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(
        'No data in this range. Reset the zoom to see all of it.',
      ),
    ).toBeVisible();
    await expect(
      canvas.queryByRole('img', { name: 'Runs over time' }),
    ).toBeNull();
  },
};

const MANY: readonly TimelineChartSeries[] = [
  {
    type: 'span',
    name: 'Deliveries',
    data: Array.from({ length: 1000 }, (_, index): TimelineChartSpan => {
      const start = at(index * 3);
      return {
        id: `delivery-${String(index)}`,
        name: 'Delivery',
        description: `#${String(index)}`,
        start,
        end: start + (20 + (index % 7) * 15) * MINUTE,
        ticks: [4, 9, 15].map((minutes) => ({
          at: start + minutes * MINUTE,
          name: 'Stop',
        })),
      };
    }),
  },
  {
    type: 'event',
    name: 'Shifts',
    data: [0, 900, 1800].map((minutes) => ({ at: at(minutes), name: 'Shift' })),
  },
];

/** A thousand rows scroll under the axis; the keyboard keeps its row clear of what stays on top. */
export const ManyRows: Story = {
  args: {
    ...single,
    'aria-label': 'Runs over time',
    series: MANY,
    eventsTitle: 'Shifts',
    maxChartHeight: 360,
  },
  play: async ({ canvas, canvasElement }) => {
    const plot = await plotOf(canvas);
    const scroller = canvasElement.querySelector('[data-scroller]');
    const isClear = (element: Element | null) => {
      const box = element?.getBoundingClientRect();
      const track = plot.querySelector('[data-track]')?.getBoundingClientRect();
      const frame = scroller?.getBoundingClientRect();
      return (
        box !== undefined &&
        track !== undefined &&
        frame !== undefined &&
        box.top >= track.bottom - 1 &&
        box.bottom <= frame.bottom + 1
      );
    };
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(isClear(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(isClear(document.activeElement)).toBe(true));
    await userEvent.tab();
    await waitFor(() => expect(readout(plot)).toMatch(/^Delivery #999/));
    const reached = () =>
      plot.querySelector('[data-reached]')?.firstElementChild ?? null;
    await waitFor(() => expect(isClear(reached())).toBe(true));
    await userEvent.keyboard('{PageUp}');
    await waitFor(() => expect(readout(plot)).toMatch(/^Delivery #899/));
    await waitFor(() => expect(isClear(reached())).toBe(true));
    // Along the events, which stay in view, the rows under them stay too.
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    scroller?.scrollTo({ top: 3000 });
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(readout(plot)).toMatch(/Shift/));
    await expect(scroller?.scrollTop).toBe(3000);
  },
};

/** A plot with a least width scrolls sideways between the names and the durations. */
export const LeastWidth: Story = {
  args: { chartMinWidth: 1200, maxChartHeight: 200 },
  play: async ({ canvas, canvasElement }) => {
    const plot = await plotOf(canvas);
    await waitFor(() =>
      expect(plot.getBoundingClientRect().width).toBeGreaterThanOrEqual(1200),
    );
    const scroller = canvasElement.querySelector('[data-scroller]');
    const name = canvas.getByText('#101').getBoundingClientRect();
    scroller?.scrollTo({ left: 300 });
    await waitFor(() => expect(scroller?.scrollLeft).toBe(300));
    await expect(canvas.getByText('#101').getBoundingClientRect().left).toBe(
      name.left,
    );
  },
};

/** On a phone the names give the plot at least half the width, each still told from the next. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className='w-[320px]'>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await waitFor(() =>
      expect(plot.getBoundingClientRect().width).toBeGreaterThan(140),
    );
    const number = canvas.getByText('#101');
    await expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth);
  },
};

/** It takes its card's height, its controls in the card's menu. */
export const InABoard: Story = {
  render: () => (
    <Board
      items={[{ id: 'runs', title: 'Runs' }]}
      layout={[{ id: 'runs', column: 0, row: 0, columnSpan: 4, rowSpan: 4 }]}
      onLayoutChange={() => undefined}
      columns={4}
      aria-label='Jobs'
    >
      {() => (
        <BoardItem hasChartMenu>
          <TimelineChart
            aria-label='Runs over time'
            series={RUNS}
            eventsTitle='Releases'
            now={NOW}
            emptyState='No runs'
            isFullHeight
            isZoomable
          />
        </BoardItem>
      )}
    </Board>
  ),
  play: async ({ canvas }) => {
    await plotOf(canvas);
    await expect(
      canvas.getByRole('button', { name: /options/i }),
    ).toBeVisible();
    await expect(canvas.queryByRole('radio', { name: 'Table' })).toBeNull();
  },
};

/** Time runs from the right in a right-to-left page, and so do the arrow keys. */
export const RightToLeft: Story = {
  decorators: [
    (Story) => (
      <I18nProvider locale='ar-EG'>
        <div dir='rtl'>
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    const first = middleOf(plot, '[data-row=import-1] path');
    const last = middleOf(plot, '[data-row=import-2] path');
    await expect(first.clientX).toBeGreaterThan(last.clientX);
    await userEvent.tab();
    await userEvent.keyboard(
      '{Control>}{Home}{/Control}{ArrowDown}{ArrowLeft}',
    );
    await expect(readout(plot)).toContain('Downloaded');
  },
};

/** While the first data is read. */
export const Pending: Story = {
  args: { series: [], isPending: true, pendingText: 'Loading runs' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Loading runs')).toBeVisible();
  },
};

/** While newer data is read, the drawing stays, dimmed. */
export const Refreshing: Story = {
  args: { isPending: true, pendingText: 'Loading runs' },
  play: async ({ canvas }) => {
    await plotOf(canvas);
    await expect(canvas.queryByText('Loading runs')).toBeNull();
  },
};

/** A failed read. */
export const Failed: Story = {
  args: {
    series: [],
    error: (
      <LoadFailure
        message='The runs did not load.'
        retryLabel='Try again'
        onRetry={fn()}
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('button', { name: 'Try again' }),
    ).toBeVisible();
  },
};

/** In a card's height, a state's words have all of it. */
export const FailedAtFullHeight: Story = {
  args: { ...Failed.args, isFullHeight: true },
  decorators: [
    (Story) => (
      <div className='h-[300px]'>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const retry = await canvas.findByRole('button', { name: 'Try again' });
    const scroller = canvasElement.querySelector('[data-scroller]');
    const box = scroller?.getBoundingClientRect();
    const place = retry.getBoundingClientRect();
    await expect(place.top - (box?.top ?? 0)).toBeGreaterThan(100);
    await expect(scroller?.scrollHeight).toBe(scroller?.clientHeight);
  },
};

/** Nothing in the app's range, whatever is outside it. */
export const Empty: Story = {
  args: { xAxis: { min: at(100), max: at(120) } },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('No runs in this range'),
    ).toBeVisible();
    // With nothing to show either way, there is no choice of a table.
    await expect(canvas.queryByRole('radio', { name: 'Table' })).toBeNull();
    await expect(canvas.queryByRole('application')).toBeNull();
  },
};

/** A picture, with nothing to point at. */
export const WithoutTooltip: Story = {
  args: { hasTooltip: false },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('img', { name: 'Runs over time' }),
    ).not.toHaveAttribute('tabindex');
  },
};

/** Without a start a row is listed with no bar; one open past `now` stands at the plot's end. */
export const RoughData: Story = {
  args: {
    ...single,
    series: [
      {
        type: 'span',
        name: 'Runs',
        data: [
          { id: 'a', name: 'No start', start: Number.NaN, end: at(20) },
          {
            id: 'b',
            name: 'Ahead',
            start: at(61),
            end: null,
            ticks: [
              { at: at(63), name: 'Second' },
              { at: Number.NaN, name: 'Unknown' },
              { at: at(62), name: 'First' },
            ],
          },
          { id: 'c', name: 'Long', start: at(-60), end: at(80) },
        ],
      },
    ],
    xAxis: { min: at(0), max: NOW },
  },
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await expect(plot.querySelectorAll('[data-row]')).toHaveLength(3);
    await expect(plot.querySelectorAll('[data-row=a] path')).toHaveLength(0);
    await expect(
      within(plot).getByRole('img', {
        name: /^Ahead, Start .*3:01:00.*0 sec so far$/,
      }),
    ).toBeInTheDocument();
    await expect(
      within(plot).getByRole('img', { name: /^No start, Start No data/ }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    await expect(
      await canvas.findByRole('row', { name: 'Ahead' }),
    ).toHaveTextContent(/First \+1 minSecond \+2 min$/);
  },
};

const THEME_SCOPES = BUILT_IN_THEMES.flatMap(({ id }) =>
  ['light', 'dark'].map((mode) => ({ id, mode })),
);

/**
 * In every theme and mode, a step and the target stand clear of the layer they are edged in, which
 * stands between them and any bar; and a duration over its target is read on a patch of that layer.
 */
export const ContrastInEveryTheme: Story = {
  tags: ['both-modes'],
  render: () => (
    <div>
      {THEME_SCOPES.map(({ id, mode }) => (
        <div key={id + mode} data-patina-theme={id}>
          <div
            data-scope={`${id} ${mode}`}
            className={`bg-surface p-4 ${mode === 'dark' ? 'dark' : ''}`}
          >
            <TimelineChart
              {...single}
              aria-label={`Runs in ${id} ${mode}`}
              series={RUNS}
              eventsTitle='Releases'
              now={NOW}
              emptyState='No runs'
              defaultSelectedKeys={['import-2']}
              target={{ after: 7 * MINUTE }}
            />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const scopes = canvasElement.querySelectorAll('[data-scope]');
    await expect(scopes).toHaveLength(THEME_SCOPES.length);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('[data-row=import-1]'),
      ).toHaveLength(scopes.length),
    );
    for (const scope of scopes) {
      const surface = getComputedStyle(scope).backgroundColor;
      // The target's line and its edge, then each step's.
      const lines = scope.querySelectorAll('[data-row=import-1] > g + g path');
      await expect(lines).toHaveLength(6);
      for (const [index, line] of lines.entries()) {
        const { stroke } = getComputedStyle(line);
        if (index % 2 === 0) {
          await expect(stroke).toBe(surface);
        } else {
          await expect(contrastRatio(stroke, surface)).toBeGreaterThan(4.5);
        }
      }
      const words = scope.querySelectorAll('[data-overtarget]');
      await expect(words).toHaveLength(4);
      const { color, backgroundColor } = getComputedStyle(words[0] ?? scope);
      await expect(
        contrastRatio(color, backgroundColor),
        scope.getAttribute('data-scope') ?? '',
      ).toBeGreaterThan(4.5);
    }
  },
};

/** Without `now`, a span with no end reaches the time at which the chart is first rendered. */
export const OpenUntilNow: Story = {
  args: {
    now: undefined,
    series: [
      {
        type: 'span',
        name: 'Import',
        data: [
          {
            id: 'import',
            name: 'Import',
            start: Date.UTC(2026, 0, 1),
            end: null,
          },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    const plot = await plotOf(canvas);
    await waitFor(() =>
      expect(plot.querySelector('[data-row=import]')).not.toBeNull(),
    );
  },
};

/**
 * A short name leaves its room to the description, and a long one is cut short before the
 * description is. Where both are long, each has half.
 */
export const NamesAndDescriptions: Story = {
  decorators: [
    (Story) => (
      <div className='w-150'>
        <Story />
      </div>
    ),
  ],
  args: {
    series: [
      {
        type: 'span',
        name: 'Runs',
        data: [
          { id: 'short', name: 'API', description: '#230416' },
          {
            id: 'long',
            name: 'Rebuild the search of every product',
            description: '#55',
          },
          {
            id: 'both',
            name: 'Rebuild the search of every product',
            description: 'after the import of every order',
          },
        ].map((row) => ({ ...row, start: at(2), end: at(10) })),
      },
    ],
  },
  play: async ({ canvas }) => {
    const partsOf = async (description: string) => {
      const second = await canvas.findByText(description);
      return { first: second.previousElementSibling, second };
    };
    const isCut = (element: Element | null) =>
      element !== null && element.scrollWidth > element.clientWidth;
    const short = await partsOf('#230416');
    await expect(isCut(short.first)).toBe(false);
    await expect(isCut(short.second)).toBe(false);
    const long = await partsOf('#55');
    await expect(isCut(long.first)).toBe(true);
    await expect(isCut(long.second)).toBe(false);
    const both = await partsOf('after the import of every order');
    await expect(both.first?.clientWidth).toBeCloseTo(
      both.second.clientWidth,
      -1,
    );
  },
};
