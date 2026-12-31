import { CartesianChart } from '@skonkwerks/patina';

const Traffic = () => (
  <CartesianChart
    aria-label='Requests by hour'
    series={[
      {
        type: 'areaspline',
        name: 'Requests',
        data: [40, 32, 28, 45, 92, 140, 168, 175, 160, 130, 88, 56],
        fillOpacity: 0.4,
      },
    ]}
    xAxis={{
      title: 'Time',
      valueFormatter: (step) => `${String(step * 2)}:00`,
    }}
    yAxis={{ title: 'Requests per second' }}
    emptyState='No requests today'
  />
);
Traffic.displayName = 'Traffic';

export default Traffic;
