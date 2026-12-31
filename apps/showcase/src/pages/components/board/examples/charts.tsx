import { useState } from 'react';

import {
  Board,
  BoardItem,
  type BoardLayout,
  CartesianChart,
} from '@skonkwerks/patina';

const items = [{ id: 'orders', title: 'Orders by day', minRowSpan: 2 }];

const initialLayout: BoardLayout = [
  { id: 'orders', column: 0, row: 0, columnSpan: 4, rowSpan: 3 },
];

const BoardWithChart = () => {
  const [layout, setLayout] = useState(initialLayout);
  return (
    <Board
      aria-label='Shop dashboard'
      items={items}
      layout={layout}
      onLayoutChange={setLayout}
    >
      {(item) => (
        <BoardItem level={4} hasChartMenu>
          <CartesianChart
            aria-label={item.title}
            isFullHeight
            series={[
              {
                type: 'column',
                name: 'Orders',
                data: [184, 199, 204, 227, 288, 373, 317],
              },
            ]}
            xAxis={{
              type: 'category',
              categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            }}
            emptyState='No orders this week'
          />
        </BoardItem>
      )}
    </Board>
  );
};
BoardWithChart.displayName = 'BoardWithChart';

export default BoardWithChart;
