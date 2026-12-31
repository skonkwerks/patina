import { CartesianChart } from '@skonkwerks/patina';

const NORTH = [
  { x: 1.2, y: 14 },
  { x: 2.8, y: 19 },
  { x: 3.1, y: 24 },
  { x: 4.6, y: 27 },
  { x: 6.3, y: 38 },
];

const DistanceAndTime = () => (
  <CartesianChart
    aria-label='Delivery time by distance'
    series={[{ type: 'scatter', name: 'Deliveries', data: NORTH }]}
    xAxis={{
      title: 'Distance',
      min: 0,
      valueFormatter: (distance) => `${String(distance)} km`,
    }}
    yAxis={{
      title: 'Delivery time',
      min: 0,
      valueFormatter: (minutes) => `${String(minutes)} min`,
    }}
    emptyState='No deliveries this week'
  />
);
DistanceAndTime.displayName = 'DistanceAndTime';

export default DistanceAndTime;
