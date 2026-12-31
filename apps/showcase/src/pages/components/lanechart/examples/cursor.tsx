import { useState } from 'react';

import { Button, LaneChart, type LaneChartSeries } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const SERIES: LaneChartSeries[] = [
  {
    type: 'lane',
    id: 'harbor',
    name: 'Harbor',
    data: [
      { x: at(12), y: 12 },
      { x: at(12, 40), y: 8 },
      { x: at(16, 5), y: 11 },
      { x: at(17, 20), y: 15 },
    ],
  },
  {
    type: 'lane',
    id: 'station',
    name: 'Station',
    data: [
      { x: at(12), y: 6 },
      { x: at(12, 40), y: 10 },
      { x: at(13, 50), y: 12 },
      { x: at(15, 10), y: 7 },
      { x: at(16, 5), y: 4 },
    ],
  },
  {
    type: 'lane',
    id: 'park',
    name: 'Park',
    data: [
      { x: at(12), y: 6 },
      { x: at(13, 50), y: 4 },
      { x: at(15, 10), y: 9 },
      { x: at(17, 20), y: 5 },
    ],
  },
];
const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeStyle: 'short',
  timeZone: 'UTC',
});

const BikesAtTime = () => {
  const [cursor, setCursor] = useState<number | null>(() => at(15, 10));
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-3 text-sm'>
        <p>
          {cursor === null
            ? 'No time selected'
            : `Selected: ${timeFormat.format(cursor)}`}
        </p>
        <Button size='sm' variant='outline' onPress={() => setCursor(at(18))}>
          Now
        </Button>
        <Button size='sm' variant='outline' onPress={() => setCursor(null)}>
          Clear
        </Button>
      </div>
      <LaneChart
        aria-label='Bikes at each depot'
        series={SERIES}
        xAxis={{ type: 'datetime', title: 'Time (UTC)' }}
        yAxis={{ title: 'Bikes', max: 16 }}
        now={at(18)}
        cursor={cursor}
        onCursorChange={setCursor}
        emptyState='No bikes at any depot'
      />
    </div>
  );
};
BikesAtTime.displayName = 'BikesAtTime';

export default BikesAtTime;
