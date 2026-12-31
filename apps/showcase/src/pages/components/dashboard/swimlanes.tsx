import { useState } from 'react';

import type { LaneChartSeries } from '@skonkwerks/patina';
import { LaneChart } from '@skonkwerks/patina';

/** A time on the sample's day, December 1, 2026, in UTC. */
const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);

const TRIPS = [
  { x: at(12, 40), from: 'harbor', to: 'station', amount: 4 },
  { x: at(13, 50), from: 'park', to: 'station', amount: 2 },
  { x: at(15, 10), from: 'station', to: 'park', amount: 5 },
  { x: at(16, 5), from: 'station', to: 'harbor', amount: 3 },
  { x: at(17, 20), from: 'park', to: 'harbor', amount: 4 },
];
const DEPOTS = [
  { id: 'harbor', name: 'Harbor', address: 'Pier 4', bikes: 12 },
  { id: 'station', name: 'Station', address: 'North door', bikes: 6 },
  { id: 'park', name: 'Park', address: 'Boathouse', bikes: 6 },
];
const nameOf = (id: string) =>
  DEPOTS.find((depot) => depot.id === id)?.name ?? id;

/** What a depot had from noon, and from each trip that changed it. */
const countsAt = ({ id, bikes }: (typeof DEPOTS)[number]) => {
  let y = bikes;
  return [
    { x: at(12), y },
    ...TRIPS.filter(({ from, to }) => from === id || to === id).map(
      ({ x, from, amount }) => {
        y += from === id ? -amount : amount;
        return { x, y };
      },
    ),
  ];
};

const SERIES: LaneChartSeries[] = [
  ...DEPOTS.map((depot) => ({
    type: 'lane' as const,
    id: depot.id,
    name: depot.name,
    description: depot.address,
    data: countsAt(depot),
  })),
  { type: 'flow', id: 'trips', name: 'Bikes moved', data: TRIPS },
  {
    type: 'interval',
    id: 'reserved',
    name: 'Reservation',
    lane: 'station',
    data: [{ start: at(13, 20), end: at(14, 50), label: 'School group' }],
  },
  {
    type: 'marker',
    id: 'recount',
    name: 'Recount',
    lane: 'park',
    data: [{ x: at(16, 40) }],
  },
];
const X_AXIS = { type: 'datetime' } as const;
const Y_AXIS = { title: 'Bikes', max: 16 };
const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** The page holds the time chosen, so what it lists under the chart is always of that time. */
const C = () => {
  const [time, setTime] = useState<number | null>(() => at(15, 10));
  const trips = TRIPS.filter(({ x }) => time !== null && x <= time);
  return (
    <div className='flex w-full flex-col gap-4'>
      <LaneChart
        aria-label='Bikes at each depot'
        series={SERIES}
        xAxis={X_AXIS}
        yAxis={Y_AXIS}
        now={at(18)}
        cursor={time}
        onCursorChange={setTime}
        isZoomable
        emptyState='No bikes yet'
      />
      <section aria-label='Trips so far' className='text-sm'>
        <h3 className='font-medium'>
          {time === null
            ? 'Choose a time in the chart'
            : `Trips by ${timeFormat.format(time)}`}
        </h3>
        <ul className='text-surface-foreground-muted mt-1'>
          {trips.map(({ x, from, to, amount }) => (
            <li key={x}>
              {timeFormat.format(x)}: {amount} from {nameOf(from)} to{' '}
              {nameOf(to)}
            </li>
          ))}
          {time !== null && trips.length === 0 && <li>None yet</li>}
        </ul>
      </section>
    </div>
  );
};
C.displayName = 'Swimlanes';

export default C;
