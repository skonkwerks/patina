import { IconPlus } from '@tabler/icons-react';
import { useState } from 'react';

import {
  Board,
  BoardItem,
  type BoardLayout,
  BoardPalette,
  Button,
  Dialog,
  DialogTrigger,
  EmptyState,
  Page,
  parseBoardLayout,
  Popover,
} from '@skonkwerks/patina';

import { Trail } from '../../../layout/trail.js';
import { readStorage, writeStorage } from '../../../lib/storage.js';
import { dashboardItems, firstLayout } from './items.js';

/**
 * The sample tracker's dashboard: a board of charts that the visitor arranges, which this browser
 * keeps, and a palette of the charts that are not on it.
 */
const DashboardPage = () => {
  const [layout, setLayout] = useState(() =>
    parseBoardLayout(readStorage('patina.tracker.board'), firstLayout),
  );
  const change = (next: BoardLayout) => {
    setLayout(next);
    writeStorage('patina.tracker.board', JSON.stringify(next));
  };
  const data = { items: dashboardItems, layout, onLayoutChange: change };
  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Sample app', href: '/tracker' },
            { label: 'Dashboard' },
          ]}
        />
      }
      title='Dashboard'
      description='Charts to move, resize, remove and add'
      actions={
        <>
          <Button onPress={() => change(firstLayout)}>Reset</Button>
          <DialogTrigger>
            <Button variant='solid' tone='primary'>
              <IconPlus aria-hidden className='size-4' />
              Add charts
            </Button>
            {/* Not modal, so that a chart can be dragged from the palette to the board behind it. */}
            <Popover isNonModal placement='bottom end'>
              <Dialog title='Add charts' closeLabel='Close' className='w-72'>
                <BoardPalette
                  {...data}
                  aria-label='Charts to add'
                  emptyState={
                    <p className='text-overlay-foreground-muted text-sm'>
                      Every chart is on the dashboard.
                    </p>
                  }
                />
              </Dialog>
            </Popover>
          </DialogTrigger>
        </>
      }
    >
      <div className='pb-10'>
        <Board
          {...data}
          aria-label='Project dashboard'
          emptyState={
            <EmptyState
              title='No charts'
              description='Select Add charts to choose some.'
            />
          }
        >
          {(item) => (
            <BoardItem hasChartMenu={item.isChart}>{item.content}</BoardItem>
          )}
        </Board>
      </div>
    </Page>
  );
};
DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
