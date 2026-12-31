import { useState } from 'react';

import { Button, CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SeriesPresets = () => {
  const [visible, setVisible] = useState<readonly string[]>(['p50', 'p95']);
  return (
    <CartesianChart
      aria-label='Delivery time by percentile'
      series={[
        {
          type: 'line',
          id: 'p50',
          name: 'p50',
          data: [24, 22, 26, 25, 31, 38, 29],
        },
        {
          type: 'line',
          id: 'p95',
          name: 'p95',
          data: [41, 39, 52, 47, 68, 85, 56],
        },
        {
          type: 'line',
          id: 'max',
          name: 'Maximum',
          data: [70, 66, 91, 80, 124, 150, 98],
        },
      ]}
      visibleSeries={visible}
      onVisibleSeriesChange={setVisible}
      legendActions={
        <Button size='sm' onPress={() => setVisible(['p50', 'p95', 'max'])}>
          Show all
        </Button>
      }
      xAxis={{ type: 'category', categories: DAYS }}
      yAxis={{ title: 'Minutes' }}
      emptyState='No deliveries this week'
    />
  );
};
SeriesPresets.displayName = 'SeriesPresets';

export default SeriesPresets;
