import { useState } from 'react';

import type {
  TimelineChartSeries,
  TimelineChartSpan,
} from '@skonkwerks/patina';
import { TimelineChart, Toggle, ToggleGroup } from '@skonkwerks/patina';

/** A time on the sample's day, December 1, 2026, in UTC. */
const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const NOW = at(12);

const IMPORTS: readonly TimelineChartSpan[] = [
  {
    id: '101',
    name: 'Import orders',
    description: '#101',
    start: at(8, 5),
    end: at(8, 17),
    ticks: [
      { at: at(8, 8), name: 'Downloaded' },
      { at: at(8, 14), name: 'Checked' },
    ],
  },
  {
    id: '103',
    name: 'Import orders',
    description: '#103',
    start: at(9, 35),
    end: at(9, 58),
    ticks: [{ at: at(9, 41), name: 'Downloaded' }],
    status: { name: 'Failed', tone: 'error' },
  },
  {
    id: '104',
    name: 'Import orders',
    description: '#104',
    start: at(10, 4),
    end: at(10, 16),
    ticks: [
      { at: at(10, 7), name: 'Downloaded' },
      { at: at(10, 13), name: 'Checked' },
    ],
  },
];
const SEARCHES: readonly TimelineChartSpan[] = [
  {
    id: '102',
    name: 'Rebuild search',
    description: '#102',
    start: at(8, 20),
    end: at(8, 47),
    ticks: [{ at: at(8, 36), name: 'Swapped in' }],
  },
  {
    id: '106',
    name: 'Rebuild search',
    description: '#106',
    start: at(11, 48),
    end: null,
  },
];
const REPORTS: readonly TimelineChartSpan[] = [
  {
    id: '105',
    name: 'Daily report',
    description: '#105',
    start: at(11),
    end: at(11, 9),
    ticks: [{ at: at(11, 6), name: 'Sent' }],
  },
];
const RUNS = [...IMPORTS, ...SEARCHES, ...REPORTS];

const SERIES: readonly TimelineChartSeries[] = [
  { type: 'span', id: 'imports', name: 'Imports', data: IMPORTS },
  { type: 'span', id: 'searches', name: 'Search', data: SEARCHES },
  { type: 'span', id: 'reports', name: 'Reports', data: REPORTS },
  {
    type: 'event',
    id: 'releases',
    name: 'Releases',
    data: [
      { at: at(9, 20), name: 'Version 4.1' },
      { at: at(10), name: 'Version 4.1.1' },
    ],
  },
];
const TARGET = { after: 15 * 60_000 };
const AXES = {
  hour: { min: at(11), max: NOW },
  morning: { min: at(8), max: NOW },
};
const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** The page holds the run chosen, so what it shows under the chart is always that run's. */
const C = () => {
  const [range, setRange] = useState<keyof typeof AXES>('morning');
  const [selected, setSelected] = useState<readonly string[]>(['103']);
  const run = RUNS.find(({ id }) => selected.includes(id));
  return (
    <div className='flex w-full flex-col gap-4'>
      <TimelineChart
        aria-label='Jobs this morning'
        series={SERIES}
        rowOrder='start'
        eventsTitle='Releases'
        rowsTitle='Run'
        durationTitle='Took'
        xAxis={AXES[range]}
        rangeKey={range}
        now={NOW}
        target={TARGET}
        selectionMode='single'
        rowsLabel='Runs'
        selectedKeys={selected}
        onSelectionChange={(keys) => setSelected([...keys])}
        isZoomable
        filter={{
          additionalFilters: (
            <ToggleGroup
              aria-label='Range'

              selectedKeys={[range]}
              onSelectionChange={(keys) =>
                setRange(keys.has('hour') ? 'hour' : 'morning')
              }
            >
              <Toggle id='hour'>Last hour</Toggle>
              <Toggle id='morning'>Morning</Toggle>
            </ToggleGroup>
          ),
        }}
        emptyState='No runs in this range'
      />
      <section aria-label='The run chosen' className='text-sm'>
        <h3 className='font-medium'>
          {run === undefined
            ? 'Choose a run in the chart'
            : `${run.name} ${run.description ?? ''}`}
        </h3>
        {run !== undefined && (
          <ul className='text-surface-foreground-muted mt-1'>
            <li>Started {timeFormat.format(run.start)}</li>
            {run.ticks?.map(({ at: time, name }) => (
              <li key={time}>
                {name} {timeFormat.format(time)}
              </li>
            ))}
            <li>
              {run.end === null
                ? 'Still running'
                : `${run.status?.name ?? 'Finished'} ${timeFormat.format(run.end)}`}
            </li>
          </ul>
        )}
      </section>
    </div>
  );
};
C.displayName = 'Timeline';

export default C;
