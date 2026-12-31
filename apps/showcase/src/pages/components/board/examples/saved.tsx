import { useState } from 'react';

import {
  Board,
  type BoardEntry,
  BoardItem,
  type BoardLayout,
  parseBoardLayout,
  Stat,
} from '@skonkwerks/patina';

type Figure = BoardEntry & { value: number };

const items: readonly Figure[] = [
  { id: 'orders', title: 'Orders', value: 312 },
  { id: 'returns', title: 'Returns', value: 12 },
  { id: 'visitors', title: 'Visitors', value: 4310 },
];

const initialLayout: BoardLayout = [
  { id: 'orders', column: 0, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'returns', column: 2, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'visitors', column: 4, row: 0, columnSpan: 2, rowSpan: 2 },
];

const STORAGE_KEY = 'shop.dashboard';

const SavedBoard = () => {
  const [layout, setLayout] = useState(() =>
    parseBoardLayout(localStorage.getItem(STORAGE_KEY), initialLayout),
  );
  return (
    <Board
      aria-label='Shop dashboard'
      items={items}
      layout={layout}
      onLayoutChange={(next) => {
        setLayout(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }}
    >
      {(item) => (
        <BoardItem level={4}>
          <Stat label='This week' value={item.value} />
        </BoardItem>
      )}
    </Board>
  );
};
SavedBoard.displayName = 'SavedBoard';

export default SavedBoard;
