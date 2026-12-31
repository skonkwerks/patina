import { CartesianChart } from '@skonkwerks/patina';

const DepotLoad = () => (
  <CartesianChart
    aria-label='Depot load by hour'
    series={[
      {
        type: 'bubble',
        name: 'Vans',
        sizeAxis: 'weight',
        data: [
          { x: 8, y: 12, size: 840 },
          { x: 12, y: 18, size: 1_260 },
          { x: 16, y: 15, size: 970 },
        ],
      },
      {
        type: 'bubble',
        name: 'Bikes',
        sizeAxis: 'parcels',
        data: [
          { x: 9, y: 6, size: 48 },
          { x: 13, y: 9, size: 95 },
          { x: 17, y: 8, size: 70 },
        ],
      },
    ]}
    sizeAxis={[
      {
        id: 'weight',
        title: 'Load',
        valueFormatter: (weight) => `${weight.toLocaleString('en')} kg`,
      },
      { id: 'parcels', title: 'Parcels' },
    ]}
    xAxis={{
      title: 'Time',
      valueFormatter: (hour) => `${String(hour)}:00`,
    }}
    yAxis={{ title: 'Vehicles' }}
    emptyState='No departures today'
  />
);
DepotLoad.displayName = 'DepotLoad';

export default DepotLoad;
