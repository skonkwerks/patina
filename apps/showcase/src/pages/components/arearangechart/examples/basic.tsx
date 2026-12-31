import { CartesianChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TemperatureRange = () => (
  <CartesianChart
    aria-label='Daily temperature range'
    series={[
      {
        type: 'arearange',
        name: 'Low to high',
        data: [
          { low: 3, high: 11 },
          { low: 4, high: 13 },
          { low: 6, high: 15 },
          { low: 5, high: 12 },
          { low: 2, high: 9 },
          { low: 1, high: 8 },
          { low: 3, high: 10 },
        ],
      },
    ]}
    xAxis={{ type: 'category', categories: DAYS }}
    yAxis={{
      title: 'Temperature',
      valueFormatter: (degrees) => `${String(degrees)} °C`,
    }}
    emptyState='No measurements this week'
  />
);
TemperatureRange.displayName = 'TemperatureRange';

export default TemperatureRange;
