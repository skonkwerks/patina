import { CartesianChart } from '@skonkwerks/patina';

const NORTH = [
  { x: 1.2, y: 14 },
  { x: 2.8, y: 19 },
  { x: 3.1, y: 24 },
  { x: 4.6, y: 27 },
  { x: 6.3, y: 38 },
];
const SOUTH = [
  { x: 1.9, y: 21 },
  { x: 2.4, y: 26 },
  { x: 4.1, y: 33 },
  { x: 5.5, y: 44 },
  { x: 7.2, y: 52 },
];

const DeliveriesByDepot = () => (
  <CartesianChart
    aria-label='Delivery time by distance and depot'
    series={[
      { type: 'scatter', name: 'North depot', data: NORTH },
      {
        type: 'scatter',
        name: 'South depot',
        data: SOUTH,
        marker: { symbol: 'diamond' },
      },
    ]}
    xAxis={{ title: 'Distance (km)', min: 0 }}
    yAxis={{ title: 'Delivery time (min)', min: 0 }}
    emptyState='No deliveries this week'
  />
);
DeliveriesByDepot.displayName = 'DeliveriesByDepot';

export default DeliveriesByDepot;
