import { CartesianChart } from '@skonkwerks/patina';

const SensorReadings = () => (
  <CartesianChart
    aria-label='Humidity by hour'
    series={[
      {
        type: 'line',
        name: 'Humidity',
        data: [48, 50, 53, null, null, 57, 55, 52, 51],
      },
    ]}
    xAxis={{ title: 'Hour' }}
    yAxis={{
      title: 'Humidity',
      min: 40,
      max: 60,
      valueFormatter: (share) => `${String(share)}%`,
    }}
    emptyState='No measurements today'
  />
);
SensorReadings.displayName = 'SensorReadings';

export default SensorReadings;
