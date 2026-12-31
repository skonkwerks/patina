import { LaneChart } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);

const ReservationsAndRecounts = () => (
  <LaneChart
    aria-label='Bikes at each depot'
    series={[
      {
        type: 'lane',
        id: 'harbor',
        name: 'Harbor',
        data: [
          { x: at(12), y: 12 },
          { x: at(12, 40), y: 8 },
          { x: at(16, 5), y: 11 },
          { x: at(17, 20), y: 15 },
        ],
      },
      {
        type: 'lane',
        id: 'station',
        name: 'Station',
        data: [
          { x: at(12), y: 6 },
          { x: at(12, 40), y: 10 },
          { x: at(13, 50), y: 12 },
          { x: at(15, 10), y: 7 },
          { x: at(16, 5), y: 4 },
        ],
      },
      {
        type: 'lane',
        id: 'park',
        name: 'Park',
        data: [
          { x: at(12), y: 6 },
          { x: at(13, 50), y: 4 },
          { x: at(15, 10), y: 9 },
          { x: at(17, 20), y: 5 },
        ],
      },
      {
        type: 'interval',
        name: 'Reservation',
        lane: 'station',
        data: [{ start: at(13, 20), end: at(14, 50), label: 'School group' }],
      },
      { type: 'interval', name: 'Rain', data: [{ start: at(16, 30) }] },
      {
        type: 'marker',
        name: 'Recount',
        lane: 'park',
        data: [{ x: at(16, 5) }],
      },
    ]}
    xAxis={{ type: 'datetime', title: 'Time (UTC)' }}
    yAxis={{ title: 'Bikes', max: 16 }}
    now={at(18)}
    emptyState='No bikes at any depot'
  />
);
ReservationsAndRecounts.displayName = 'ReservationsAndRecounts';

export default ReservationsAndRecounts;
