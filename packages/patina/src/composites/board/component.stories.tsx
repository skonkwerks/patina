import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, type Mock, waitFor, within } from 'storybook/test';

import { Dialog, DialogTrigger } from '../../aria/dialog/index.js';
import { Popover } from '../../aria/popover/index.js';
import { Chip } from '../../chip/index.js';
import { EmptyState } from '../../emptystate/index.js';
import { dragData, sendDragEvent } from '../../internal/dragdrop.testing.js';
import { nextFrame, nextFrames } from '../../internal/frame.testing.js';
import { Stat } from '../../stat/index.js';
import { dragBy } from '../carousel/drag.testing.js';
import { CartesianChart } from '../cartesianchart/index.js';
import { InfoButton } from '../infobutton/index.js';
import { PieChart } from '../piechart/index.js';
import {
  Board,
  type BoardEntry,
  BoardItem,
  type BoardLayout,
  BoardPalette,
  parseBoardLayout,
} from './index.js';

const ITEMS: readonly BoardEntry[] = [
  {
    id: 'revenue',
    title: 'Revenue',
    description: 'Each day of the week',
    columnSpan: 2,
    rowSpan: 3,
    minColumnSpan: 2,
    minRowSpan: 2,
  },
  {
    id: 'orders',
    title: 'Orders',
    description: 'Each day of the week',
    columnSpan: 2,
    rowSpan: 3,
    minRowSpan: 2,
  },
  { id: 'returns', title: 'Returns', description: 'This week' },
  { id: 'visitors', title: 'Visitors', description: 'This week' },
];

const LAYOUT: BoardLayout = [
  { id: 'revenue', column: 0, row: 0, columnSpan: 2, rowSpan: 3 },
  { id: 'orders', column: 2, row: 0, columnSpan: 2, rowSpan: 3 },
  { id: 'returns', column: 0, row: 3, columnSpan: 1, rowSpan: 2 },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const contentOf = ({ id, title }: BoardEntry) =>
  id === 'revenue' || id === 'orders' ? (
    <CartesianChart
      aria-label={`${title} by day`}
      isFullHeight
      series={[
        {
          type: id === 'revenue' ? 'area' : 'column',
          name: title,
          data: [24, 31, 28, 35, 42, 51, 38],
        },
      ]}
      xAxis={{ type: 'category', categories: DAYS }}
      emptyState='No sales this week'
      hasLegend={false}
    />
  ) : (
    <Stat label='This week' value={id === 'returns' ? '12' : '4,310'} />
  );

type SampleProps = {
  initial?: BoardLayout;
  isReadOnly?: boolean;
  hasPalette?: boolean;
  columns?: number;
  onSave: Mock<(layout: BoardLayout) => void>;
};

/** A board with its layout held, and its palette beside it. */
const Sample = ({
  initial = LAYOUT,
  isReadOnly = false,
  hasPalette = false,
  columns = 4,
  onSave,
}: SampleProps) => {
  const [layout, setLayout] = useState(initial);
  const data = {
    items: ITEMS,
    layout,
    columns,
    onLayoutChange: (next: BoardLayout) => {
      setLayout(next);
      onSave(next);
    },
  };
  return (
    <div className='flex flex-col gap-4'>
      {hasPalette && (
        <BoardPalette
          {...data}
          aria-label='Items to add'
          emptyState={<EmptyState title='Everything is on the board' />}
          className='w-72'
        />
      )}
      <Board
        {...data}
        aria-label='Shop'
        isReadOnly={isReadOnly}
        emptyState={
          <EmptyState
            title='Nothing on the board'
            description='Add an item from the list.'
          />
        }
      >
        {(item) => <BoardItem>{contentOf(item)}</BoardItem>}
      </Board>
    </div>
  );
};

const meta = {
  title: 'Composites/Board',
  component: Sample,
  args: { onSave: fn<(layout: BoardLayout) => void>() },
  decorators: [
    (Story) => (
      <div style={{ width: 960 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Sample>;

export default meta;
type Story = StoryObj<typeof meta>;
type Canvas = Parameters<NonNullable<Story['play']>>[0]['canvas'];

/** Where an item is drawn, from the board's top left corner. */
const boxOf = (canvas: Canvas, name: string) => {
  const board = canvas
    .getByRole('group', { name: 'Shop' })
    .getBoundingClientRect();
  const item = canvas.getByRole('group', { name }).getBoundingClientRect();
  return {
    left: Math.round(item.left - board.left),
    top: Math.round(item.top - board.top),
    width: Math.round(item.width),
    height: Math.round(item.height),
  };
};

/** The titles in the order the Tab key and a screen reader meet them. */
const titlesOf = (canvas: Canvas) =>
  canvas.getAllByRole('heading').map((heading) => heading.textContent);

/** One column and the gap after it, on a board of four in 960 pixels. */
const COLUMN = 244;
/** One row and the gap under it. */
const ROW = 112;

/** Two charts that fill their items, and a figure. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(boxOf(canvas, 'Orders')).toEqual({
        left: 2 * COLUMN,
        top: 0,
        width: 2 * COLUMN - 16,
        height: 3 * ROW - 16,
      }),
    );
    const item = canvas.getByRole('group', { name: 'Orders' });
    const plot = canvas.getByRole('application', { name: 'Orders by day' });
    await expect(titlesOf(canvas)).toEqual(['Revenue', 'Orders', 'Returns']);
    await expect(plot.getBoundingClientRect().bottom).toBeLessThan(
      item.getBoundingClientRect().bottom,
    );
  },
};

/**
 * With the mouse: Revenue dragged over Orders changes places with it, and is saved once, on the
 * release. The page's order follows.
 */
export const Dragged: Story = {
  play: async ({ canvas, args }) => {
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    const handle = canvas.getByRole('button', { name: 'Move Revenue' });
    await dragBy(handle, { x: 2 * COLUMN + 30, y: 12 });
    await waitFor(() => expect(boxOf(canvas, 'Revenue').left).toBe(2 * COLUMN));
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(0));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(titlesOf(canvas)).toEqual(['Orders', 'Revenue', 'Returns']);
    // The drag was not also a press, which would hold the item for the arrow keys.
    await expect(handle).toHaveAttribute('aria-pressed', 'false');
  },
};

/** A corner dragged: the item takes whole columns and rows, never fewer than its least. */
export const Resized: Story = {
  play: async ({ canvas }) => {
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    await dragBy(canvas.getByRole('button', { name: 'Resize Revenue' }), {
      x: COLUMN - 40,
      y: -9 * ROW,
    });
    await waitFor(() =>
      expect(boxOf(canvas, 'Revenue')).toEqual({
        left: 0,
        top: 0,
        width: 3 * COLUMN - 16,
        height: 2 * ROW - 16,
      }),
    );
    await waitFor(() => expect(boxOf(canvas, 'Orders').top).toBe(2 * ROW));
  },
};

/**
 * From the keyboard: Enter holds the item, each arrow moves it a step and says where it is, Enter
 * keeps the change and Escape takes it back. The focus stays on the control throughout, though the
 * item changes its place in the page.
 */
export const FromTheKeyboard: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const board = canvas.getByRole('group', { name: 'Shop' });
    const status = board.querySelector(':scope > [aria-live]');
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    const handle = canvas.getByRole('button', { name: 'Move Revenue' });
    handle.focus();
    // Before it is held, an arrow scrolls the page as ever.
    await userEvent.keyboard('{ArrowRight}');
    await expect(boxOf(canvas, 'Revenue').left).toBe(0);
    await userEvent.keyboard('{Enter}');
    await expect(status).toHaveTextContent('Use the arrow keys.');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(status).toHaveTextContent('Revenue: column 3, row 1');
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(0));
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(titlesOf(canvas)).toEqual(['Orders', 'Revenue', 'Returns']);
    await expect(handle).toHaveFocus();
    await expect(status).toHaveTextContent('Revenue is in place');

    // At the edge it says so, rather than nothing.
    await userEvent.keyboard('{Enter}{ArrowRight}');
    await expect(status).toHaveTextContent('No further that way');
    await userEvent.keyboard('{Escape}');

    await userEvent.keyboard('{Enter}{ArrowDown}{Escape}');
    await waitFor(() => expect(boxOf(canvas, 'Revenue').top).toBe(0));
    await expect(handle).toHaveFocus();
    await expect(args.onSave).toHaveBeenCalledTimes(1);

    const resize = canvas.getByRole('button', { name: 'Resize Returns' });
    resize.focus();
    await userEvent.keyboard('{Enter}{ArrowRight}{ArrowDown}');
    await expect(status).toHaveTextContent('Returns: 2 wide, 3 tall');
    // Going on to another control keeps the change.
    canvas.getByRole('button', { name: 'Remove Orders' }).focus();
    await expect(args.onSave).toHaveBeenCalledTimes(2);
    await expect(canvasElement.ownerDocument.activeElement).toBe(
      canvas.getByRole('button', { name: 'Remove Orders' }),
    );
  },
};

/** By presses alone, for a person who can neither drag nor type: the same steps as buttons. */
export const ByPresses: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    const handle = canvas.getByRole('button', { name: 'Move Returns' });
    await userEvent.click(handle);
    await userEvent.click(canvas.getByRole('button', { name: 'Move right' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Move up' }));
    await waitFor(() =>
      expect(boxOf(canvas, 'Returns')).toMatchObject({ left: COLUMN, top: 0 }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(handle).toHaveFocus();
    // A press elsewhere also keeps the change.
    await userEvent.click(handle);
    await userEvent.click(canvas.getByRole('button', { name: 'Move left' }));
    await userEvent.click(canvas.getByRole('heading', { name: 'Orders' }));
    await expect(args.onSave).toHaveBeenCalledTimes(2);
    await expect(canvas.queryByRole('button', { name: 'Done' })).toBeNull();
  },
};

/**
 * Items off the board wait in the palette. Its button adds one in the first place it fits, and a
 * removed one goes back. The focus goes to the next item each time, never to nowhere.
 */
export const Palette: Story = {
  args: { hasPalette: true, initial: LAYOUT.slice(0, 2) },
  play: async ({ canvas, userEvent }) => {
    const palette = within(canvas.getByRole('group', { name: 'Items to add' }));
    await expect(palette.getAllByRole('listitem')).toHaveLength(2);
    await userEvent.click(palette.getByRole('button', { name: 'Add Returns' }));
    await waitFor(() =>
      expect(boxOf(canvas, 'Returns')).toMatchObject({ left: 0, top: 3 * ROW }),
    );
    await expect(
      palette.getByRole('button', { name: 'Add Visitors' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(palette.getByText('Everything is on the board')).toBeVisible();
    await expect(
      canvas.getByRole('group', { name: 'Items to add' }),
    ).toHaveFocus();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Visitors' }),
    );
    await expect(
      canvas.getByRole('button', { name: 'Move Returns' }),
    ).toHaveFocus();
    await expect(palette.getByText('Visitors')).toBeVisible();
  },
};

/** An item dragged from the palette: the others make room, and it lands where it was dropped. */
export const DraggedFromThePalette: Story = {
  args: { hasPalette: true },
  play: async ({ canvas, args }) => {
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    const board = canvas.getByRole('group', { name: 'Shop' });
    const card = canvas.getByRole('listitem');
    const { left, top } = board.getBoundingClientRect();
    const data = dragData();
    sendDragEvent(card, 'dragstart', data);
    await nextFrames();
    const place = { clientX: left + 3.5 * COLUMN, clientY: top + 20 };
    sendDragEvent(board, 'dragenter', data, place);
    await nextFrame();
    sendDragEvent(board, 'dragover', data, place);
    await waitFor(() => expect(boxOf(canvas, 'Orders').top).toBe(2 * ROW));
    await expect(args.onSave).not.toHaveBeenCalled();
    sendDragEvent(board, 'drop', data, place);
    sendDragEvent(card, 'dragend', data);
    await waitFor(() =>
      expect(boxOf(canvas, 'Visitors')).toMatchObject({
        left: 3 * COLUMN,
        top: 0,
      }),
    );
    await expect(args.onSave).toHaveBeenCalledTimes(1);
  },
};

/** On a phone: one column in the same order, with an arrangement of its own. */
export const Phone: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent, args }) => {
    await waitFor(() =>
      expect(boxOf(canvas, 'Orders')).toMatchObject({
        left: 0,
        top: 3 * ROW,
        width: 360,
      }),
    );
    canvas.getByRole('button', { name: 'Move Orders' }).focus();
    await userEvent.keyboard('{Enter}{ArrowUp}{Enter}');
    await waitFor(() => expect(boxOf(canvas, 'Orders').top).toBe(0));
    // The full width's places are as they were; the phone's are beside them.
    const [saved] = args.onSave.mock.lastCall ?? [];
    await expect(saved).toEqual(
      LAYOUT.map((placement, index) => ({
        ...placement,
        byColumns: {
          1: {
            column: 0,
            row: [3, 0, 6][index],
            columnSpan: 1,
            rowSpan: placement.rowSpan,
          },
        },
      })),
    );
  },
};

/** Right to left, the first column is at the right, and a drag follows the pointer. */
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
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(boxOf(canvas, 'Revenue').left).toBe(2 * COLUMN));
    await dragBy(canvas.getByRole('button', { name: 'Move Revenue' }), {
      x: -2 * COLUMN,
      y: 0,
    });
    await waitFor(() => expect(boxOf(canvas, 'Revenue').left).toBe(0));
    await dragBy(canvas.getByRole('button', { name: 'Resize Returns' }), {
      x: -COLUMN,
      y: 0,
    });
    await waitFor(() =>
      expect(boxOf(canvas, 'Returns').width).toBe(2 * COLUMN - 16),
    );
    // The arrows go the way they point, and so do the words on their buttons.
    await userEvent.click(canvas.getByRole('button', { name: 'Move Returns' }));
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await waitFor(() => expect(boxOf(canvas, 'Returns').left).toBe(COLUMN));
    await userEvent.click(
      canvas.getByRole('button', { name: 'Resize Returns' }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Narrower' }));
    await userEvent.keyboard('{Escape}{Enter}{ArrowRight}{Enter}');
    await waitFor(() =>
      expect(boxOf(canvas, 'Returns').width).toBe(COLUMN - 16),
    );
  },
};

/**
 * A flick: the pointer goes down, moves and lets go before the board is drawn again. The item lands
 * where it was let go, and nothing is left held. Dragging one item while another is held by its
 * steps keeps the first one's change too.
 */
export const Flicked: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    const flick = (name: string, x: number) => {
      const handle = canvas.getByRole('button', { name });
      const { left, top } = handle.getBoundingClientRect();
      const send = (type: string, clientX: number) =>
        handle.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            button: 0,
            buttons: type === 'pointerup' ? 0 : 1,
            pressure: type === 'pointerup' ? 0 : 0.5,
            clientX,
            clientY: top + 9,
          }),
        );
      send('pointerdown', left + 9);
      send('pointermove', left + 19);
      send('pointermove', left + 9 + x);
      send('pointerup', left + 9 + x);
    };
    flick('Move Revenue', 2 * COLUMN);
    await waitFor(() => expect(boxOf(canvas, 'Revenue').left).toBe(2 * COLUMN));
    await expect(args.onSave).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Move Returns' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Move right' }));
    flick('Move Orders', 2 * COLUMN);
    await waitFor(() => expect(boxOf(canvas, 'Orders').left).toBe(2 * COLUMN));
    await waitFor(() => expect(boxOf(canvas, 'Returns').left).toBe(COLUMN));
    await expect(args.onSave).toHaveBeenCalledTimes(3);
  },
};

/**
 * While an item is held, the board shows its cells, and lights the ones the item will take. In six
 * columns, two are a third of the width and three are half. A step past what is seen scrolls to it.
 */
export const Cells: Story = {
  args: { columns: 6 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const squares = () => canvasElement.querySelectorAll('[aria-hidden] > div');
    const lit = () => canvasElement.querySelectorAll('[data-lit]').length;
    await expect(lit()).toBe(0);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Resize Returns' }),
    );
    await expect(lit()).toBe(2);
    await userEvent.keyboard('{ArrowRight}');
    await expect(lit()).toBe(4);
    await userEvent.keyboard('{ArrowDown>12/}');
    await expect(lit()).toBe(28);
    const handle = canvas.getByRole('button', { name: 'Resize Returns' });
    await waitFor(() =>
      expect(handle.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        window.innerHeight,
      ),
    );
    await userEvent.keyboard('{Escape}');
    await expect(squares()).toHaveLength(0);
  },
};

/** A board only to be read: no controls to change it. */
export const ReadOnly: Story = {
  args: { isReadOnly: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /^Move/ })).toBeNull();
    await expect(canvas.queryByRole('button', { name: /^Remove/ })).toBeNull();
  },
};

/** An empty board says how to fill it. A saved layout that cannot be read gives the first one. */
export const Empty: Story = {
  args: { initial: parseBoardLayout('[]', LAYOUT), hasPalette: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Nothing on the board')).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  },
};

const TITLED_ITEMS: readonly BoardEntry[] = [
  { id: 'delivery', title: 'Delivery time' },
  { id: 'endings', title: 'How orders end' },
];

const TITLED_LAYOUT: BoardLayout = [
  { id: 'delivery', column: 0, row: 0, columnSpan: 2, rowSpan: 4 },
  { id: 'endings', column: 2, row: 0, columnSpan: 2, rowSpan: 4 },
];

/** Two charts whose titles say what they measure, with their controls in the title bar or not. */
const TitledSample = ({ hasChartMenu }: { hasChartMenu: boolean }) => (
  <Board
    items={TITLED_ITEMS}
    layout={TITLED_LAYOUT}
    onLayoutChange={() => undefined}
    columns={4}
    aria-label='Shop'
  >
    {({ id, title }) => (
      <BoardItem
        hasChartMenu={hasChartMenu}
        info={
          <DialogTrigger>
            <InfoButton aria-label={`About ${title}`} />
            <Popover placement='bottom start'>
              <Dialog
                title={`About ${title}`}
                closeLabel='Close'
                className='max-w-72'
              >
                Orders of the last seven days.
              </Dialog>
            </Popover>
          </DialogTrigger>
        }
        badges={id === 'endings' && <Chip tone='warning'>Sample data</Chip>}
      >
        {id === 'delivery' ? (
          <CartesianChart
            aria-label='Delivery time by day'
            isFullHeight
            isZoomable
            series={[
              { type: 'line', name: 'p50', data: [24, 31, 28, 35, 42] },
              { type: 'line', name: 'p95', data: [44, 51, 48, 65, 72] },
            ]}
            xAxis={{ type: 'category', categories: DAYS.slice(0, 5) }}
            emptyState='No deliveries this week'
          />
        ) : (
          <PieChart
            aria-label='How orders end'
            isFullHeight
            series={{
              type: 'donut',
              name: 'Orders',
              data: [
                { id: 'delivered', name: 'Delivered to the door', y: 119 },
                { id: 'returned', name: 'Returned within a week', y: 25 },
                { id: 'cancelled', name: 'Cancelled by the shop', y: 6 },
                { id: 'other', name: 'Other', y: 2 },
              ],
            }}
            emptyState='No orders this week'
          />
        )}
      </BoardItem>
    )}
  </Board>
);

/**
 * An item's `info` and `badges` stand beside its title. Each chart's controls stand under it, level
 * with the legend's foot, and a legend's words stay on one line.
 */
export const TitleBar: Story = {
  render: () => <TitledSample hasChartMenu={false} />,
  play: async ({ canvas }) => {
    const item = within(canvas.getByRole('group', { name: 'How orders end' }));
    const title = item.getByRole('heading').getBoundingClientRect();
    const info = item
      .getByRole('button', { name: 'About How orders end' })
      .getBoundingClientRect();
    const badge = item.getByText('Sample data').getBoundingClientRect();
    await expect(info.left - title.right).toBeLessThan(12);
    await expect(badge.left).toBeGreaterThanOrEqual(info.right);
    const names = [
      'Delivered to the door',
      'Returned within a week',
      'Cancelled by the shop',
    ];
    for (const name of names) {
      const entry = await item.findByRole('button', {
        name: new RegExp(`^${name}`),
      });
      await expect(entry.getBoundingClientRect().height).toBeLessThan(28);
    }
    const legend = item
      .getByRole('toolbar', { name: 'Legend' })
      .getBoundingClientRect();
    const view = item
      .getByRole('radiogroup', { name: 'View' })
      .getBoundingClientRect();
    await expect(view.bottom).toBeGreaterThanOrEqual(legend.bottom);
  },
};

/**
 * With `hasChartMenu`, a chart's controls are one menu in the title bar, and only its legend stands
 * under it. Zoom, chosen there while the table shows, brings the chart back and puts the focus on
 * the plot.
 */
export const ChartMenu: Story = {
  render: () => <TitledSample hasChartMenu />,
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Zoom' })).toBeNull();
    const choose = async (item: string, role: string, name: string) => {
      await userEvent.click(
        canvas.getByRole('button', { name: `Chart options for ${item}` }),
      );
      await userEvent.click(await page.findByRole(role, { name }));
      await waitFor(() => expect(page.queryByRole('menu')).toBeNull());
    };
    await choose('How orders end', 'menuitemradio', 'Table');
    await expect(
      canvas.getByRole('grid', { name: 'How orders end' }),
    ).toBeVisible();

    await choose('Delivery time', 'menuitemradio', 'Table');
    await expect(
      canvas.getByRole('grid', { name: 'Delivery time by day' }),
    ).toBeVisible();
    await choose('Delivery time', 'menuitem', 'Zoom');
    const plot = canvas.getByRole('application', {
      name: 'Delivery time by day',
    });
    await waitFor(() => expect(plot).toHaveFocus());
    // While a range is being chosen, the menu offers to stop.
    await choose('Delivery time', 'menuitem', 'Cancel zoom');
    await choose('Delivery time', 'menuitem', 'Zoom');
    await waitFor(() => expect(plot).toHaveFocus());
    await userEvent.keyboard('{Home}{Enter}{ArrowRight}{ArrowRight}{Enter}');
    await choose('Delivery time', 'menuitem', 'Reset zoom');
    await expect(
      canvas.getByRole('button', { name: 'Chart options for Delivery time' }),
    ).toHaveFocus();
  },
};

/** In a narrow item with every control, a badge goes under the title, and neither runs over a control. */
export const NarrowTitleBar: Story = {
  render: () => (
    <Board
      items={TITLED_ITEMS}
      layout={[
        { id: 'delivery', column: 0, row: 0, columnSpan: 1, rowSpan: 2 },
      ]}
      onLayoutChange={() => undefined}
      columns={4}
      aria-label='Shop'
    >
      {() => (
        <BoardItem
          hasChartMenu
          info={<InfoButton aria-label='About Delivery time' />}
          badges={<Chip>Sample data from last week</Chip>}
        >
          <CartesianChart
            aria-label='Delivery time by day'
            isFullHeight
            series={[{ type: 'line', name: 'p50', data: [24, 31, 28] }]}
            xAxis={{ type: 'category', categories: DAYS.slice(0, 3) }}
            emptyState='No deliveries this week'
          />
        </BoardItem>
      )}
    </Board>
  ),
  play: async ({ canvas }) => {
    const chip = canvas.getByText('Sample data from last week');
    const menu = await canvas.findByRole('button', {
      name: 'Chart options for Delivery time',
    });
    const title = canvas.getByRole('heading', { name: 'Delivery time' });
    await expect(title.clientWidth).toBeGreaterThan(60);
    await expect(chip.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      title.getBoundingClientRect().bottom,
    );
    const end = chip.parentElement?.getBoundingClientRect().right ?? Infinity;
    await expect(end).toBeLessThanOrEqual(menu.getBoundingClientRect().left);
  },
};
