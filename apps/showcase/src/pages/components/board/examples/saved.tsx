import { useState, useSyncExternalStore } from 'react';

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

/** The stored text, and nothing on a server, which has no storage. Only this component changes it. */
const useStored = () =>
  useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(STORAGE_KEY),
    () => null,
  );

const SavedBoard = () => {
  const stored = useStored();
  const [changed, setChanged] = useState<BoardLayout | null>(null);
  const layout = changed ?? parseBoardLayout(stored, initialLayout);
  return (
    <Board
      aria-label='Shop dashboard'
      items={items}
      layout={layout}
      onLayoutChange={(next) => {
        setChanged(next);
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
