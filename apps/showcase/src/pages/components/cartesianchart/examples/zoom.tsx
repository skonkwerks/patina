import { useState } from 'react';

import {
  CartesianChart,
  type CartesianChartZoomRange,
} from '@skonkwerks/patina';

const DAY = 86_400_000;
const START = Date.UTC(2026, 10, 1);
const VISITS = Array.from({ length: 30 }, (_, day) => ({
  x: START + day * DAY,
  y: 900 + 40 * (day % 7) + 12 * day,
}));

const ZoomedVisits = () => {
  const [zoomRange, setZoomRange] = useState<CartesianChartZoomRange | null>(
    null,
  );
  const start = zoomRange?.x?.startValue;
  return (
    <div className='flex flex-col gap-3'>
      <p className='text-sm'>
        {start === undefined
          ? 'Showing the full range'
          : `Showing from ${new Date(start).toISOString().slice(0, 10)}`}
      </p>
      <CartesianChart
        aria-label='Visits by day'
        series={[{ type: 'area', name: 'Visits', data: VISITS }]}
        isZoomable
        zoomRange={zoomRange}
        onZoomRangeChange={setZoomRange}
        xAxis={{ type: 'datetime', title: 'Date (UTC)' }}
        yAxis={{ title: 'Visits' }}
        emptyState='No visits in this range'
      />
    </div>
  );
};
ZoomedVisits.displayName = 'ZoomedVisits';

export default ZoomedVisits;
