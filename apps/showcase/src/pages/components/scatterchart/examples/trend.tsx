import { CartesianChart } from '@skonkwerks/patina';

const NORTH = [
  { x: 1.2, y: 14 },
  { x: 2.8, y: 19 },
  { x: 3.1, y: 24 },
  { x: 4.6, y: 27 },
  { x: 6.3, y: 38 },
];

const DeliveriesWithTrend = () => (
  <CartesianChart
    aria-label='Delivery time by distance, with trend'
    series={[
      { type: 'scatter', name: 'Deliveries', data: NORTH },
      {
        type: 'line',
        name: 'Trend',
        linkedTo: ':previous',
        dashStyle: 'Dash',
        data: [
          { x: 1.2, y: 13.3 },
          { x: 6.3, y: 37.2 },
        ],
      },
    ]}
    xAxis={{ title: 'Distance (km)', min: 0 }}
    yAxis={{ title: 'Delivery time (min)', min: 0 }}
    emptyState='No deliveries this week'
  />
);
DeliveriesWithTrend.displayName = 'DeliveriesWithTrend';

export default DeliveriesWithTrend;
