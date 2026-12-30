import { IconPlus } from '@tabler/icons-react';
import { type ReactNode, useState } from 'react';

import {
  Board,
  type BoardEntry,
  BoardItem,
  type BoardLayout,
  BoardPalette,
  Button,
  CartesianChart,
  Chip,
  Dialog,
  DialogTrigger,
  InfoButton,
  parseBoardLayout,
  Popover,
  Stat,
} from '@skonkwerks/patina';

import { readStorage, writeStorage } from '../../../lib/storage.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const dollars = (value: number) => `$${String(value)}k`;

type SampleItem = BoardEntry & {
  content: ReactNode;
  /** What the item measures, behind the info button beside its title. */
  about?: string;
  badge?: string;
};

const ITEMS: readonly SampleItem[] = [
  {
    id: 'revenue',
    title: 'Revenue',
    description: 'By day, against last week',
    columnSpan: 3,
    rowSpan: 3,
    minRowSpan: 2,
    content: (
      <CartesianChart
        aria-label='Revenue by day'
        isFullHeight
        series={[
          {
            type: 'area',
            name: 'This week',
            data: [24, 31, 28, 35, 42, 51, 38],
          },
          {
            type: 'line',
            name: 'Last week',
            data: [22, 27, 30, 31, 36, 44, 37],
            dashStyle: 'Dash',
          },
        ]}
        xAxis={{ type: 'category', categories: DAYS }}
        yAxis={{ valueFormatter: dollars }}
        emptyState='No sales this week'
      />
    ),
  },
  {
    id: 'channels',
    title: 'Orders by channel',
    description: 'Web and store, stacked',
    about:
      'Orders placed each day, on the web and in the store. An order counts on the day it is placed.',
    columnSpan: 3,
    rowSpan: 3,
    minRowSpan: 2,
    content: (
      <CartesianChart
        aria-label='Orders by channel and day'
        isFullHeight
        series={[
          {
            type: 'column',
            name: 'Web',
            data: [120, 141, 133, 158, 190, 242, 205],
          },
          {
            type: 'column',
            name: 'Store',
            data: [64, 58, 71, 69, 98, 131, 112],
          },
        ]}
        stacking='normal'
        xAxis={{ type: 'category', categories: DAYS }}
        emptyState='No orders this week'
      />
    ),
  },
  {
    id: 'returns',
    title: 'Returns',
    description: 'This week',
    columnSpan: 2,
    content: <Stat label='This week' value='12' />,
  },
  {
    id: 'visitors',
    title: 'Visitors',
    description: 'This week',
    columnSpan: 2,
    content: <Stat label='This week' value='4,310' />,
  },
  {
    id: 'delivery',
    title: 'Delivery time',
    description: 'The typical day this week',
    about: 'Half of the orders arrive within this time.',
    badge: 'Sample data',
    columnSpan: 3,
    rowSpan: 3,
    minRowSpan: 2,
    content: (
      <CartesianChart
        aria-label='Delivery time by day'
        isFullHeight
        series={[
          { type: 'line', name: 'p50', data: [24, 22, 26, 25, 31, 38, 29] },
        ]}
        xAxis={{ type: 'category', categories: DAYS }}
        yAxis={{ valueFormatter: (minutes) => `${String(minutes)} min` }}
        emptyState='No deliveries this week'
      />
    ),
  },
];

/**
 * What a person starts with; delivery time waits in the list. Of the board's six columns, two are a
 * third of the width, three are half and four are two thirds.
 */
const FIRST_LAYOUT: BoardLayout = [
  { id: 'revenue', column: 0, row: 0, columnSpan: 4, rowSpan: 3 },
  { id: 'channels', column: 0, row: 3, columnSpan: 4, rowSpan: 3 },
  { id: 'returns', column: 4, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'visitors', column: 4, row: 2, columnSpan: 2, rowSpan: 2 },
];

/** A board whose arrangement this browser keeps, and the list of what is not on it. */
const C = () => {
  const [layout, setLayout] = useState(() =>
    parseBoardLayout(readStorage('patina.sample.board'), FIRST_LAYOUT),
  );
  const change = (next: BoardLayout) => {
    setLayout(next);
    writeStorage('patina.sample.board', JSON.stringify(next));
  };
  const data = { items: ITEMS, layout, onLayoutChange: change };
  return (
    <div className='flex w-full flex-col gap-4'>
      <div className='flex flex-wrap justify-end gap-2'>
        <DialogTrigger>
          <Button>
            <IconPlus aria-hidden className='h-4 w-4' />
            Add item
          </Button>
          {/* Not modal, so that an item can be dragged from the list to the board behind it. */}
          <Popover isNonModal placement='bottom end'>
            <Dialog
              title='Add to the board'
              closeLabel='Close'
              className='w-72'
            >
              <BoardPalette
                {...data}
                aria-label='Items to add'
                emptyState={
                  <p className='text-overlay-foreground-muted text-sm'>
                    Every item is on the board.
                  </p>
                }
              />
            </Dialog>
          </Popover>
        </DialogTrigger>
        <Button onPress={() => change(FIRST_LAYOUT)}>Start over</Button>
      </div>
      <Board {...data} aria-label='Shop dashboard'>
        {(item) => (
          <BoardItem
            level={3}
            hasChartMenu={item.about !== undefined}
            info={
              item.about !== undefined && (
                <DialogTrigger>
                  <InfoButton aria-label={`About ${item.title}`} />
                  <Popover placement='bottom start'>
                    <Dialog
                      title={`About ${item.title}`}
                      closeLabel='Close'
                      className='max-w-72'
                    >
                      {item.about}
                    </Dialog>
                  </Popover>
                </DialogTrigger>
              )
            }
            badges={
              item.badge !== undefined && (
                <Chip tone='warning'>{item.badge}</Chip>
              )
            }
          >
            {item.content}
          </BoardItem>
        )}
      </Board>
    </div>
  );
};
C.displayName = 'Arranged';

export default C;
