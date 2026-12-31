import { useState } from 'react';

import {
  ActionMenu,
  Board,
  BoardItem,
  type BoardLayout,
  Chip,
  MenuItem,
  Stat,
} from '@skonkwerks/patina';

const items = [{ id: 'orders', title: 'Orders' }];

const initialLayout: BoardLayout = [
  { id: 'orders', column: 0, row: 0, columnSpan: 3, rowSpan: 2 },
];

const BoardTitleBar = () => {
  const [layout, setLayout] = useState(initialLayout);
  return (
    <Board
      aria-label='Shop dashboard'
      items={items}
      layout={layout}
      onLayoutChange={setLayout}
    >
      {(item) => (
        <BoardItem
          level={4}
          allowsRemoving={false}
          badges={<Chip tone='warning'>Delayed</Chip>}
          actions={
            <ActionMenu
              aria-label={`Actions for ${item.title}`}
              onAction={() => {
                /* Export the figures. */
              }}
            >
              <MenuItem id='export'>Export</MenuItem>
            </ActionMenu>
          }
        >
          <Stat label='This week' value={312} />
        </BoardItem>
      )}
    </Board>
  );
};
BoardTitleBar.displayName = 'BoardTitleBar';

export default BoardTitleBar;
