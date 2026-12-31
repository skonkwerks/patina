import { useState } from 'react';

import {
  Board,
  type BoardEntry,
  BoardItem,
  type BoardLayout,
  BoardPalette,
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
];

const BoardWithPalette = () => {
  const [layout, setLayout] = useState(initialLayout);
  const data = { items, layout, onLayoutChange: setLayout };
  return (
    <div className='flex flex-col gap-6'>
      <BoardPalette
        {...data}
        aria-label='Figures to add'
        emptyState={<p className='text-sm'>All figures are on the board.</p>}
        className='max-w-sm'
      />
      <Board {...data} aria-label='Shop dashboard'>
        {(item) => (
          <BoardItem level={4}>
            <Stat label='This week' value={item.value} />
          </BoardItem>
        )}
      </Board>
    </div>
  );
};
BoardWithPalette.displayName = 'BoardWithPalette';

export default BoardWithPalette;
