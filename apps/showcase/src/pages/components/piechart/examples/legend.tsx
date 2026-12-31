import { useRef } from 'react';

import { Button, PieChart, type PieChartRef } from '@skonkwerks/patina';

const VisitsByDevice = () => {
  const chart = useRef<PieChartRef>(null);
  return (
    <PieChart
      ref={chart}
      aria-label='Visits by device'
      series={{
        type: 'pie',
        name: 'Visits',
        data: [
          { id: 'phone', name: 'Phone', y: 5_210 },
          { id: 'laptop', name: 'Laptop', y: 3_480 },
          { id: 'tablet', name: 'Tablet', y: 940 },
        ],
      }}
      legendTitle='Devices'
      legendActions={
        <>
          <Button
            size='sm'
            onPress={() =>
              chart.current?.setVisibleSegments(['phone', 'tablet'])
            }
          >
            Touch devices
          </Button>
          <Button size='sm' onPress={() => chart.current?.showAllSegments()}>
            Show all
          </Button>
        </>
      }
      emptyState='No visits today'
    />
  );
};
VisitsByDevice.displayName = 'VisitsByDevice';

export default VisitsByDevice;
