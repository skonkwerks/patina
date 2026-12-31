import { CartesianChart } from '@skonkwerks/patina';

const Temperature = () => (
  <CartesianChart
    aria-label='Temperature by hour'
    series={[
      {
        type: 'spline',
        name: 'Temperature',
        data: [4, 3, 3, 5, 9, 13, 16, 17, 15, 11, 8, 6],
      },
    ]}
    xAxis={{
      title: 'Time',
      valueFormatter: (step) => `${String(step * 2)}:00`,
    }}
    yAxis={{
      title: 'Temperature',
      valueFormatter: (degrees) => `${String(degrees)} °C`,
    }}
    emptyState='No measurements today'
  />
);
Temperature.displayName = 'Temperature';

export default Temperature;
