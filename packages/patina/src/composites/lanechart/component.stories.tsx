import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/component.js';
import { Board, BoardItem } from '../board/index.js';
import { LoadFailure } from '../loadstatus/failure.js';
import { LaneChart } from './index.js';
import type { LaneChartRef, LaneChartSeries } from './types.js';

const START = Date.UTC(2026, 11, 28, 14);
const MINUTE = 60_000;
/** A time so many minutes after 2 PM. */
const at = (minutes: number) => START + minutes * MINUTE;

const DEPOTS: readonly LaneChartSeries[] = [
  {
    type: 'lane',
    id: 'harbor',
    name: 'Harbor',
    description: 'Pier 4',
    data: [
      { x: at(0), y: 8 },
      { x: at(20), y: 5 },
      { x: at(80), y: 9 },
    ],
  },
  {
    type: 'lane',
    id: 'station',
    name: 'Station',
    description: 'North door',
    data: [
      { x: at(0), y: 6 },
      { x: at(20), y: 9 },
      { x: at(50), y: 7 },
      { x: at(80), y: 3 },
    ],
  },
  {
    type: 'lane',
    id: 'park',
    name: 'Park',
    description: 'By the lake',
    data: [
      { x: at(0), y: 4 },
      { x: at(50), y: 6 },
    ],
  },
  {
    type: 'flow',
    id: 'moved',
    name: 'Bikes moved',
    data: [
      { x: at(20), from: 'harbor', to: 'station', amount: 3, label: '3' },
      { x: at(50), from: 'station', to: 'park', amount: 2, label: '2' },
      { x: at(80), from: 'station', to: 'harbor', amount: 4, label: '4' },
    ],
  },
  {
    type: 'interval',
    id: 'reserved',
    name: 'Reservation',
    lane: 'station',
    data: [{ start: at(30), end: at(70), label: 'No. 12' }],
  },
  {
    type: 'marker',
    id: 'recount',
    name: 'Recount',
    lane: 'park',
    data: [{ x: at(60) }],
  },
];

const meta = {
  title: 'Composites/LaneChart',
  component: LaneChart,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Bikes at each depot',
    series: DEPOTS,
    xAxis: { type: 'datetime' },
    yAxis: { title: 'Bikes', max: 18 },
    now: at(100),
    onCursorChange: fn(),
    emptyState: 'No bikes yet',
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[44rem] max-w-full rounded-lg border p-6'>
      <LaneChart {...args} />
    </div>
  ),
} satisfies Meta<typeof LaneChart>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Parameters<NonNullable<Story['play']>>[0]['canvas'];

/** The plot, once it is measured and drawn. */
const plotIn = async (canvas: Canvas) => {
  const plot = await canvas.findByRole('application', {
    name: 'Bikes at each depot',
  });
  await waitFor(() =>
    expect(plot.querySelector('[data-lane] path')).toBeVisible(),
  );
  return plot;
};
const readoutIn = (plot: HTMLElement) => plot.querySelector('[aria-live]');
const tooltipIn = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector<HTMLElement>('[inert]');
/** How far along the plot a line stands, from its left; none when it is not drawn. */
const placeOf = (plot: HTMLElement, mark: string) => {
  const line = plot.querySelector(`line[data-${mark}]`);
  return line === null ? undefined : Number(line.getAttribute('x1'));
};
/** Each thing the readout says from now on, as a screen reader hears it. */
const listenTo = (readout: Element | null) => {
  const heard: string[] = [];
  const observer = new MutationObserver(() => {
    heard.push(readout?.textContent ?? '');
  });
  if (readout) {
    observer.observe(readout, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
  return { heard, stop: () => observer.disconnect() };
};
/** The lanes' text beside the plot. */
const besidePlot = (canvas: Canvas) =>
  canvas.getAllByRole('listitem').map((item) => item.textContent);
/** Where a time stands on the screen, in a chart from 2 PM to 3:40 PM. */
const pointAt = (plot: HTMLElement, minutes: number) => {
  const box = plot.getBoundingClientRect();
  return {
    target: plot,
    coords: {
      clientX: box.left + (box.width * minutes) / 100,
      clientY: box.top + box.height / 2,
    },
  };
};
const pressAt = async (
  user: ReturnType<typeof userEvent.setup>,
  plot: HTMLElement,
  minutes: number,
) => user.pointer({ ...pointAt(plot, minutes), keys: '[MouseLeft]' });

/**
 * Three depots and the bikes moved between them. The names stand beside their lanes, outside the
 * plot, where a screen reader reads them; nothing is chosen until the reader does.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    await expect(plot).toHaveAttribute('aria-roledescription', 'lane chart');
    await expect(besidePlot(canvas)).toEqual([
      'Harbor Pier 4',
      'Station North door',
      'Park By the lake',
    ]);
    await expect(plot.contains(canvas.getByRole('list'))).toBe(false);
    await expect(placeOf(plot, 'cursor')).toBeUndefined();
    await expect(placeOf(plot, 'now')).toBeGreaterThan(0);
    // A lane's fill ends as a step does: straight down, never on a slope.
    const line = plot.querySelectorAll('[data-lane="harbor"] path')[1];
    await expect(line?.getAttribute('d')).toMatch(
      /^M[\d.]+,[\d.]+H[\d.]+V[\d.]+H[\d.]+V[\d.]+H[\d.]+$/,
    );
  },
};

/**
 * From the keyboard: Tab shows the latest change and says it, and chooses nothing. The arrows
 * choose the next change or the last one, Home and End the ends, a value from the page between two
 * changes is stepped from, and Enter pins.
 */
export const Keyboard: Story = {
  args: { tooltip: { footer: () => 'From the depot log' } },
  play: async ({ args, canvas, canvasElement }) => {
    const plot = await plotIn(canvas);
    const readout = readoutIn(plot);
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await expect(readout).toHaveTextContent(/3:20 PM/);
    await expect(readout).toHaveTextContent('Harbor, Bikes 9 of 18');
    await expect(readout).toHaveTextContent('4 from Station to Harbor');
    await expect(args.onCursorChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(70));
    await expect(readout).toHaveTextContent('Reservation ends: No. 12');
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(60));
    await expect(readout).toHaveTextContent('Reservation open: No. 12');
    await expect(readout).toHaveTextContent(/Recount$/);
    await userEvent.keyboard('{Home}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(0));
    await expect(besidePlot(canvas)[0]).toBe('Harbor 8 of 18Pier 4');
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(30));
    await expect(readout).toHaveTextContent('Reservation starts: No. 12');
    await userEvent.keyboard('{PageDown}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(50));
    await userEvent.keyboard('{End}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(80));

    // Escape hides the crosshair, and leaves the cursor.
    await userEvent.keyboard('{Escape}');
    await expect(tooltipIn(canvasElement)).toBeNull();
    await expect(readout).toBeEmptyDOMElement();
    await expect(placeOf(plot, 'cursor')).toBeGreaterThan(0);

    await userEvent.keyboard('{Enter}');
    const pinned = await within(canvasElement.ownerDocument.body).findByRole(
      'dialog',
    );
    await expect(pinned).toHaveTextContent('From the depot log');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(plot).toHaveFocus());
    await expect(args.onCursorChange).toHaveBeenCalledTimes(7);
  },
};

/**
 * Pointing looks and says nothing; a press chooses the nearest change and says it once; a press
 * where the cursor stands pins it.
 */
export const Press: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const user = userEvent.setup();
    const page = within(canvasElement.ownerDocument.body);
    const plot = await plotIn(canvas);
    const readout = readoutIn(plot);
    await user.pointer(pointAt(plot, 52));
    await expect(tooltipIn(canvasElement)).toHaveTextContent(
      '2 from Station to Park',
    );
    await expect(readout).toBeEmptyDOMElement();
    await expect(args.onCursorChange).not.toHaveBeenCalled();

    const { heard, stop } = listenTo(readout);
    await pressAt(user, plot, 52);
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(50));
    await expect(plot).toHaveFocus();
    await waitFor(() => expect(heard).toHaveLength(1));
    await expect(heard[0]).toMatch(/2:50 PM.*2 from Station to Park/);
    await expect(page.queryByRole('dialog')).toBeNull();

    await user.pointer(pointAt(plot, 21));
    await expect(args.onCursorChange).toHaveBeenCalledTimes(1);
    await expect(placeOf(plot, 'crosshair')).toBeLessThan(
      placeOf(plot, 'cursor') ?? 0,
    );
    await user.pointer(pointAt(plot, 50));
    await pressAt(user, plot, 50);
    await expect(await page.findByRole('dialog')).toBeVisible();
    await expect(args.onCursorChange).toHaveBeenCalledTimes(1);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
    stop();
  },
};

/** A finger does not hover first: its press chooses a time, which is said once. */
export const Touch: Story = {
  play: async ({ args, canvas }) => {
    const plot = await plotIn(canvas);
    const { heard, stop } = listenTo(readoutIn(plot));
    await userEvent.setup().pointer({ ...pointAt(plot, 21), keys: '[TouchA]' });
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(20));
    await waitFor(() => expect(heard).toHaveLength(1));
    await expect(heard[0]).toContain('3 from Harbor to Station');
    stop();
  },
};

/**
 * A press from a pointer that has not moved since the focus left: it brings the focus back, and only
 * the time chosen is said.
 */
export const PressWithoutMoving: Story = {
  play: async ({ args, canvas }) => {
    const user = userEvent.setup();
    const plot = await plotIn(canvas);
    await user.pointer(pointAt(plot, 21));
    plot.focus();
    plot.blur();
    await waitFor(() => expect(placeOf(plot, 'crosshair')).toBeUndefined());
    const { heard, stop } = listenTo(readoutIn(plot));
    await user.pointer({ keys: '[MouseLeft]' });
    await expect(plot).toHaveFocus();
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(20));
    await waitFor(() => expect(heard).not.toHaveLength(0));
    await expect(heard).toEqual([
      expect.stringContaining('3 from Harbor to Station'),
    ]);
    stop();
  },
};

/** The first press, where the cursor already stands: it pins, and the readout says nothing. */
export const FirstPressAtTheCursor: Story = {
  args: { defaultCursor: at(50) },
  play: async ({ args, canvas, canvasElement }) => {
    const plot = await plotIn(canvas);
    await pressAt(userEvent.setup(), plot, 50);
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole('dialog'),
    ).toBeVisible();
    await expect(readoutIn(plot)).toBeEmptyDOMElement();
    await expect(args.onCursorChange).not.toHaveBeenCalled();
  },
};

/**
 * The page holds the cursor: a key asks for a time, and nothing moves or is said until the page
 * gives it back. A time the page sets itself may stand between two changes, and is not said.
 */
export const Controlled: Story = {
  render: function Render({ onCursorChange, ...args }) {
    const chart = useRef<LaneChartRef>(null);
    const [cursor, setCursor] = useState<number | null>(() => at(50));
    const [isHeld, setIsHeld] = useState(false);
    return (
      <div className='flex w-[44rem] max-w-full flex-col gap-3'>
        <div className='flex gap-2'>
          <Button onPress={() => setIsHeld(true)}>Hold it</Button>
          <Button onPress={() => setCursor(at(55))}>2:55</Button>
          <Button onPress={() => chart.current?.setCursor(null)}>Clear</Button>
        </div>
        <LaneChart
          {...args}
          ref={chart}
          cursor={cursor}
          onCursorChange={(next) => {
            onCursorChange?.(next);
            if (!isHeld) {
              setCursor(next);
            }
          }}
        />
      </div>
    );
  },
  play: async ({ args, canvas }) => {
    const plot = await plotIn(canvas);
    const readout = readoutIn(plot);
    plot.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(60));
    await expect(readout).toHaveTextContent(/3:00 PM/);

    await userEvent.click(canvas.getByRole('button', { name: '2:55' }));
    const between = placeOf(plot, 'cursor');
    await expect(readout).toBeEmptyDOMElement();
    await expect(besidePlot(canvas)[1]).toContain('7 of 18');
    plot.focus();
    await userEvent.keyboard('{ArrowLeft}');
    // Its values are those of 2:50, so back goes to the change before that.
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(30));

    await userEvent.click(canvas.getByRole('button', { name: '2:55' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Hold it' }));
    plot.focus();
    await userEvent.keyboard('{Escape}{ArrowRight}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(60));
    await expect(placeOf(plot, 'cursor')).toBe(between);
    await expect(readout).not.toHaveTextContent(/3:00 PM/);

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(null);
    await expect(placeOf(plot, 'cursor')).toBe(between);
  },
};

/** Times by the day, with one chosen between them, which is written to the minute; or none at all. */
export const TimeBetweenDays: Story = {
  args: {
    now: undefined,
    cursor: at(5),
    series: [
      {
        type: 'lane',
        name: 'Harbor',
        data: [0, 1, 2].map((day) => ({
          x: Date.UTC(2026, 11, 28 + day),
          y: day + 1,
        })),
      },
    ],
  },
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    await expect(plot).toHaveTextContent(/2:05 PM/);
  },
};

export const NotATime: Story = {
  args: { cursor: Number.NaN },
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    await expect(placeOf(plot, 'cursor')).toBeUndefined();
  },
};

/** With no tooltip the plot is still where a time is chosen, and it is still said. */
export const WithoutTooltip: Story = {
  args: { hasTooltip: false },
  play: async ({ args, canvas, canvasElement }) => {
    const plot = await plotIn(canvas);
    await userEvent.tab();
    await expect(plot).toHaveFocus();
    await userEvent.keyboard('{Home}{Enter}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(0));
    await expect(readoutIn(plot)).toHaveTextContent('Harbor, Bikes 8 of 18');
    await expect(tooltipIn(canvasElement)).toBeNull();
    await expect(
      within(canvasElement.ownerDocument.body).queryByRole('dialog'),
    ).toBeNull();
  },
};

/**
 * A lane hidden from the legend: the bikes it sent and took are short arrows, their words say it is
 * hidden, and what is marked on it goes too, its legend item saying why. With every lane hidden,
 * the drawing's place says so.
 */
export const HiddenLane: Story = {
  args: { defaultCursor: at(50), onVisibleSeriesChange: fn() },
  play: async ({ args, canvas }) => {
    const plot = await plotIn(canvas);
    const height = plot.getBoundingClientRect().height;
    await expect(plot.querySelector('[data-interval]')).not.toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Station' }));
    await expect(plot.querySelector('[data-interval]')).toBeNull();
    const reservation = canvas.getByRole('button', { name: 'Reservation' });
    await expect(reservation).toHaveAttribute('aria-pressed', 'true');
    await expect(reservation).toHaveAccessibleDescription(
      'Hidden with Station',
    );
    // It draws nothing to stand out, so it dims nothing, as a lane's own item does.
    const strength = () =>
      plot.querySelector('[data-lane="harbor"]')?.getAttribute('opacity');
    canvas.getByRole('button', { name: 'Park' }).focus();
    await waitFor(() => expect(strength()).not.toBe('1'));
    reservation.focus();
    await waitFor(() => expect(strength()).toBe('1'));
    await expect(args.onVisibleSeriesChange).toHaveBeenLastCalledWith([
      'harbor',
      'park',
      'moved',
      'reserved',
      'recount',
    ]);
    // The lanes left share its room, so the legend stays under the pointer.
    await expect(plot.getBoundingClientRect().height).toBe(height);
    const shafts = plot.querySelector('[data-flows] path')?.getAttribute('d');
    await expect(shafts?.match(/M/g)).toHaveLength(3);
    plot.focus();
    await userEvent.keyboard('{ArrowLeft}{ArrowRight}');
    await expect(readoutIn(plot)).toHaveTextContent(
      '2 from Station (hidden) to Park',
    );
    await expect(readoutIn(plot)).not.toHaveTextContent('Station, Bikes');

    await userEvent.click(canvas.getByRole('button', { name: 'Harbor' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Park' }));
    await expect(canvas.getByText(/^Every lane is hidden/)).toBeVisible();
  },
};

/**
 * Zoomed from the keyboard: the arrows then only look, Enter sets each end, and the cursor stays.
 * Out of the range, it is not drawn, and the names keep its values.
 */
export const Zoomable: Story = {
  args: {
    isZoomable: true,
    defaultCursor: at(0),
    onZoomRangeChange: fn(),
    yAxis: { title: 'Bikes' },
  },
  play: async ({ args, canvas, canvasElement }) => {
    const plot = await plotIn(canvas);
    const words = canvasElement.querySelector('[role="status"]');
    const top = () =>
      plot.querySelectorAll('[data-lane="park"] path')[1]?.getAttribute('d');
    const before = top();
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom' }));
    await expect(plot).toHaveFocus();
    await expect(words).toHaveTextContent(/^Choose where the range starts/);
    await userEvent.keyboard('{End}{ArrowLeft}');
    await expect(args.onCursorChange).not.toHaveBeenCalled();
    await expect(placeOf(plot, 'cursor')).toBe(0);
    await userEvent.keyboard('{Escape}');
    await expect(words).toHaveTextContent('Zoom canceled');
    await expect(tooltipIn(canvasElement)).toHaveTextContent(/2:00 PM/);

    await userEvent.click(canvas.getByRole('button', { name: 'Zoom' }));
    await userEvent.keyboard('{End}{Enter}{ArrowLeft}{ArrowLeft}');
    await expect(canvasElement.querySelector('[data-zoomband]')).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(args.onZoomRangeChange).toHaveBeenLastCalledWith({
      x: { startValue: at(60), endValue: at(80) },
    });
    await expect(args.onCursorChange).not.toHaveBeenCalled();
    await expect(placeOf(plot, 'cursor')).toBeUndefined();
    await expect(besidePlot(canvas)[0]).toBe('Harbor 8Pier 4');
    // 9 is still the greatest value in view, and the lanes keep their scale.
    await expect(top()?.split(',')[1]?.split('H')[0]).toBe(
      before?.split('V')[1]?.split('H')[0],
    );

    // The cursor is out of view, so a key steps from the time in it.
    await userEvent.keyboard('{Escape}');
    plot.blur();
    plot.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(70));
    await userEvent.click(canvas.getByRole('button', { name: 'Reset zoom' }));
    await expect(args.onZoomRangeChange).toHaveBeenLastCalledWith(null);
  },
};

/** Zoomed by a drag, which chooses no time; and into a range with no change in it. */
export const ZoomByDrag: Story = {
  args: { isZoomable: true, onZoomRangeChange: fn() },
  play: async ({ args, canvas }) => {
    const user = userEvent.setup();
    const plot = await plotIn(canvas);
    await user.pointer([
      { ...pointAt(plot, 20), keys: '[MouseLeft>]' },
      pointAt(plot, 40),
      { ...pointAt(plot, 60), keys: '[/MouseLeft]' },
    ]);
    await expect(args.onZoomRangeChange).toHaveBeenCalledWith({
      x: { startValue: at(20), endValue: at(60) },
    });
    await expect(args.onCursorChange).not.toHaveBeenCalled();
  },
};

export const ZoomedOnNothing: Story = {
  args: {
    isZoomable: true,
    zoomRange: { x: { startValue: at(1), endValue: at(9) } },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(/^No data in this range/),
    ).toBeVisible();
  },
};

/**
 * As a table: a row for each change, with what each depot had from then on. Pressing a row chooses
 * its time, keeps the focus there, and says nothing.
 */
export const TableView: Story = {
  args: { defaultCursor: at(50) },
  play: async ({ args, canvas, canvasElement }) => {
    await plotIn(canvas);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const table = canvas.getByRole('grid', { name: 'Bikes at each depot' });
    const rows = within(table).getAllByRole('row');
    await expect(rows).toHaveLength(8);
    await expect(rows[0]).toHaveTextContent(
      'TimeHarbor, BikesStation, BikesPark, BikesBikes movedReservationRecount',
    );
    await expect(rows[4]).toHaveTextContent(/2:50 PM UTC At the cursor/);
    await expect(rows[4]).toHaveTextContent('2 from Station to Park');
    // A reservation is written where it starts and ends, not between.
    await expect(rows[3]).toHaveTextContent('Reservation starts: No. 12');
    await expect(rows[4]).not.toHaveTextContent('Reservation open');
    rows[1]?.focus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(20));
    await expect(rows[2]).toHaveFocus();
    await expect(rows[2]).toHaveAttribute('data-current');
    await expect(rows[4]).not.toHaveAttribute('data-current');
    await expect(
      canvasElement.querySelector('[aria-live="polite"][aria-atomic]'),
    ).toBeEmptyDOMElement();
  },
};

/** Time runs right to left, the names at the right, and the arrows follow it. */
export const RightToLeft: Story = {
  args: { defaultCursor: at(20) },
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='w-[44rem] max-w-full'>
        <LaneChart {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ args, canvas }) => {
    const plot = await plotIn(canvas);
    await expect(
      canvas.getByRole('list').getBoundingClientRect().left,
    ).toBeGreaterThan(plot.getBoundingClientRect().left);
    const before = placeOf(plot, 'cursor') ?? 0;
    plot.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(30));
    await expect(placeOf(plot, 'cursor')).toBeLessThan(before);
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onCursorChange).toHaveBeenLastCalledWith(at(20));
  },
};

/** As the lanes get lower, their text gives way; the value stays, and no text leaves its lane. */
export const LowLanes: Story = {
  args: { defaultCursor: at(50) },
  render: (args) => (
    <div className='flex w-[44rem] max-w-full flex-col gap-6'>
      {[48, 32, 24].map((laneHeight) => (
        <LaneChart key={laneHeight} {...args} laneHeight={laneHeight} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getAllByRole('list')).toHaveLength(3));
    const lists = canvas.getAllByRole('list');
    await expect(lists.map((list) => list.textContent)).toEqual([
      'Harbor 5 of 18Pier 4Station 7 of 18North doorPark 6 of 18By the lake',
      'Harbor 5 of 18Pier 4Station 7 of 18North doorPark 6 of 18By the lake',
      'Harbor 5 of 18Station 7 of 18Park 6 of 18',
    ]);
    for (const item of canvas.getAllByRole('listitem')) {
      await expect(item.scrollHeight).toBeLessThanOrEqual(item.clientHeight);
    }
  },
};

/**
 * The cursor's label stays inside the plot at either end, stands in the place of the present's
 * where they would meet, and never moves the lanes or the names.
 */
export const CursorLabel: Story = {
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    const box = () => plot.getBoundingClientRect();
    const first = box();
    const now = canvas.getByText('Now');
    await waitFor(() => expect(now).toBeVisible());
    const label = () => {
      const element = plot.querySelector('[data-segment="cursor"]');
      return element?.getBoundingClientRect();
    };
    plot.focus();
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(label()?.width).toBeGreaterThan(20));
    await waitFor(() => expect(label()?.left).toBeCloseTo(box().left, 0));
    await expect(now).toBeVisible();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(now).not.toBeVisible());
    await expect(label()?.right).toBeLessThanOrEqual(box().right + 0.5);
    await expect(box()).toEqual(first);
  },
};

/**
 * A maximum of each lane's own, one that changes, a gap where nothing is known, a stretch and a
 * moment across every lane, and several flows and reservations at once.
 */
export const EveryKind: Story = {
  args: {
    isZoomable: true,
    defaultCursor: at(50),
    yAxis: {
      title: 'Bikes',
      max: [
        { x: at(0), y: 12 },
        { x: at(40), y: 18 },
      ],
    },
    series: [
      ...DEPOTS.slice(0, 2),
      {
        type: 'lane',
        id: 'park',
        name: 'Park, by the boathouse and the lake',
        max: 6,
        fillOpacity: 0.5,
        data: [
          { x: at(0), y: 4 },
          { x: at(25), y: null },
          { x: at(50), y: 6 },
        ],
      },
      {
        type: 'flow',
        id: 'moved',
        name: 'Bikes moved',
        data: [
          { x: at(50), from: 'harbor', to: 'station', amount: 3 },
          { x: at(50), from: 'station', to: 'park', amount: 2, label: 'Van' },
          { x: at(50), from: 'park', to: 'harbor', amount: 1 },
        ],
      },
      {
        type: 'interval',
        id: 'reserved',
        name: 'Reservation',
        lane: 'station',
        data: [5, 10, 15, 20, 25].map((start) => ({
          start: at(start),
          end: at(start + 40),
        })),
      },
      {
        type: 'interval',
        id: 'closed',
        name: 'Closed for the storm',
        dashStyle: 'Dot',
        data: [{ start: at(62), end: at(74) }],
      },
      {
        type: 'marker',
        id: 'shift',
        name: 'Shift change',
        marker: { symbol: 'diamond' },
        data: [{ x: at(90), label: 'Evening' }],
      },
    ],
  },
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    await expect(plot.querySelectorAll('[data-interval]')).toHaveLength(3);
    await expect(canvas.getByText('+2')).toBeInTheDocument();
    await expect(plot.querySelectorAll('[data-band] rect')).toHaveLength(1);
    plot.focus();
    await userEvent.keyboard('{Home}');
    await expect(readoutIn(plot)).toHaveTextContent('Harbor, Bikes 8 of 12');
    await userEvent.keyboard('{End}');
    await expect(readoutIn(plot)).toHaveTextContent('Shift change: Evening');
    // Its line has a gap, not a fall to zero.
    await expect(
      plot
        .querySelectorAll('[data-lane="park"] path')[1]
        ?.getAttribute('d')
        ?.match(/M/g),
    ).toHaveLength(2);
  },
};

export const Pending: Story = {
  args: { series: [], isPending: true, pendingText: 'Reading the depots' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Reading the depots')).toBeVisible();
    await expect(canvas.queryByRole('application')).toBeNull();
  },
};

export const Empty: Story = {
  args: { series: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No bikes yet')).toBeVisible();
  },
};

/** A failed refresh keeps the drawing as last read, with the failure above it. */
export const FailedRefresh: Story = {
  args: {
    error: (
      <LoadFailure
        message='The depots did not answer.'
        retryLabel='Retry'
        onRetry={fn()}
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The depots did not answer.')).toBeVisible();
    await plotIn(canvas);
  },
};

/** It fills its container, and gives the height back when the container has less. */
export const FullHeight: Story = {
  args: { isFullHeight: true, filter: { seriesFilter: true } },
  render: function Render(args) {
    const [isTall, setIsTall] = useState(true);
    return (
      <div className='flex w-[44rem] max-w-full flex-col gap-3'>
        <Button onPress={() => setIsTall(!isTall)}>Resize</Button>
        <div data-holder style={{ height: isTall ? 460 : 300 }}>
          <LaneChart {...args} />
        </div>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const plot = await plotIn(canvas);
    const holder = canvasElement.querySelector('[data-holder]');
    const isInside = () =>
      expect(holder?.scrollHeight).toBeLessThanOrEqual(
        holder?.clientHeight ?? 0,
      );
    await waitFor(isInside);
    const tall = plot.getBoundingClientRect().height;
    await expect(tall).toBeGreaterThan(250);
    await userEvent.click(canvas.getByRole('button', { name: 'Resize' }));
    await waitFor(() =>
      expect(plot.getBoundingClientRect().height).toBeLessThan(tall - 100),
    );
    await waitFor(isInside);
  },
};

/** In a dashboard's item it fills the item, and its controls are the menu in the title bar. */
export const InABoardItem: Story = {
  args: { isFullHeight: true, isZoomable: true },
  render: (args) => (
    <Board
      items={[{ id: 'bikes', title: 'Bikes' }]}
      layout={[{ id: 'bikes', column: 0, row: 0, columnSpan: 4, rowSpan: 4 }]}
      onLayoutChange={() => undefined}
      columns={4}
      aria-label='Depots'
    >
      {() => (
        <BoardItem hasChartMenu>
          <LaneChart {...args} />
        </BoardItem>
      )}
    </Board>
  ),
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const plot = await plotIn(canvas);
    await expect(canvas.queryByRole('radio', { name: 'Table' })).toBeNull();
    const open = async () =>
      userEvent.click(canvas.getByRole('button', { name: /options/i }));
    await open();
    await userEvent.click(await page.findByRole('menuitem', { name: 'Zoom' }));
    await waitFor(() => expect(plot).toHaveFocus());
    await userEvent.keyboard('{Home}{Enter}{ArrowRight}{Enter}');
    await waitFor(() =>
      expect(plot.querySelectorAll('[data-flows] path')).toHaveLength(2),
    );
    await open();
    await userEvent.click(
      await page.findByRole('menuitemradio', { name: 'Table' }),
    );
    const table = await canvas.findByRole('grid', {
      name: 'Bikes at each depot',
    });
    await expect(within(table).getAllByRole('row')).toHaveLength(3);
  },
};

/** In less room than its least width it scrolls sideways, the names staying in view. */
export const LeastWidth: Story = {
  args: { chartMinWidth: 640 },
  render: (args) => (
    <div className='w-80 max-w-full'>
      <LaneChart {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    const left = () => canvas.getByRole('list').getBoundingClientRect().left;
    const before = left();
    plot.focus();
    await userEvent.keyboard('{Home}{End}');
    await waitFor(() =>
      expect(plot.getBoundingClientRect().left).toBeLessThan(before),
    );
    await expect(left()).toBeCloseTo(before, 0);
  },
};

export const OnEachLayer: Story = {
  args: { defaultCursor: at(50) },
  render: (args) => (
    <div className='flex flex-col gap-4'>
      <div className='bg-canvas text-canvas-foreground p-4'>
        <LaneChart {...args} layer='canvas' />
      </div>
      <div className='bg-overlay text-overlay-foreground p-4'>
        <LaneChart {...args} layer='overlay' />
      </div>
    </div>
  ),
};

/**
 * Twelve lanes and 5,000 changes. A key moves the cursor without the lanes being drawn again, and
 * the table has them a page at a time.
 */
export const ManyChanges: Story = {
  args: {
    'aria-label': 'Bikes at each depot',
    laneHeight: 32,
    now: undefined,
    yAxis: { max: 60 },
    series: [
      ...Array.from({ length: 12 }, (_, lane) => ({
        type: 'lane' as const,
        id: `depot-${String(lane)}`,
        name: `Depot ${String(lane + 1)}`,
        color: `var(--patina-clr-chart-${String((lane % 8) + 1)})`,
        data: Array.from({ length: 417 }, (_each, index) => ({
          x: at(index * 12 + lane),
          y: 30 + ((index * 7 + lane * 11) % 29),
        })),
      })),
      {
        type: 'flow',
        id: 'moved',
        name: 'Bikes moved',
        data: Array.from({ length: 200 }, (_, index) => ({
          x: at(index * 25),
          from: `depot-${String(index % 12)}`,
          to: `depot-${String((index + 3) % 12)}`,
          amount: 1,
        })),
      },
    ],
  },
  play: async ({ canvas }) => {
    const plot = await plotIn(canvas);
    const drawn = plot.querySelector('[data-lane] path');
    plot.focus();
    await userEvent.keyboard('{Home}{ArrowRight}{PageDown}');
    await expect(plot.querySelector('[data-lane] path')).toBe(drawn);
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }));
    const table = await canvas.findByRole('grid');
    await expect(within(table).getAllByRole('row')).toHaveLength(101);
    // It opens on the cursor's page.
    await expect(within(table).getByText('At the cursor')).toBeInTheDocument();
    await expect(
      canvas.getByRole('list', { name: 'Table pages' }),
    ).toBeVisible();
  },
};

/** The axis in the reader's own time zone: its ticks are at their hours and days. */
export const LocalTime: Story = {
  args: { xAxis: { type: 'datetime', timeZone: 'local' } },
  play: async ({ canvas }) => {
    const plot = await canvas.findByRole('application');
    await waitFor(() => expect(plot.querySelector('rect')).not.toBeNull());
  },
};
