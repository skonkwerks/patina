import { useState } from 'react';

import {
  addToBoard,
  Board,
  BoardItem,
  type BoardLayout,
  Button,
  EmptyState,
  Stat,
} from '@skonkwerks/patina';

const orders = { id: 'orders', title: 'Orders' };
const items = [orders];

const EmptyBoard = () => {
  const [layout, setLayout] = useState<BoardLayout>([]);
  return (
    <Board
      aria-label='Shop dashboard'
      items={items}
      layout={layout}
      onLayoutChange={setLayout}
      emptyState={
        <EmptyState
          title='No figures'
          actions={
            <Button
              onPress={() => setLayout(addToBoard(layout, orders, { items }))}
            >
              Add orders
            </Button>
          }
        />
      }
    >
      {() => (
        <BoardItem level={4}>
          <Stat label='This week' value={312} />
        </BoardItem>
      )}
    </Board>
  );
};
EmptyBoard.displayName = 'EmptyBoard';

export default EmptyBoard;
