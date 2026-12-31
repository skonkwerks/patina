import { CartesianChart } from '@skonkwerks/patina';

const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 1, 6);
const VISITS = [120, 180, 260, 340, 390, 410, 380, 350, 330, 300, 240, 170];

const VisitsByHour = () => (
  <CartesianChart
    aria-label='Visits by hour'
    series={[
      {
        type: 'line',
        name: 'Visits',
        data: VISITS.map((y, hour) => ({ x: START + hour * HOUR, y })),
      },
      { type: 'x-threshold', name: 'Release', value: START + 4 * HOUR },
    ]}
    xAxis={{
      type: 'datetime',
      title: 'Time (UTC)',
      timeZone: 'UTC',
      tickInterval: 2 * HOUR,
    }}
    yAxis={{ title: 'Visits' }}
    emptyState='No visits in this range'
  />
);
VisitsByHour.displayName = 'VisitsByHour';

export default VisitsByHour;
