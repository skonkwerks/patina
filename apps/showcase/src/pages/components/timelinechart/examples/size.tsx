import { TimelineChart } from '@skonkwerks/patina';

const at = (hour: number, minute = 0) => Date.UTC(2026, 11, 1, hour, minute);
const MINUTE = 60_000;
const RUNS = Array.from({ length: 24 }, (_, index) => ({
  id: String(index + 1),
  name: `Run ${String(index + 1)}`,
  start: at(8) + index * 10 * MINUTE,
  end: at(8) + (index * 10 + 4 + (index % 5)) * MINUTE,
}));

const ScrollingJobRuns = () => (
  <TimelineChart
    aria-label='Jobs this morning'
    series={[{ type: 'span', name: 'Imports', data: RUNS }]}
    rowsTitle='Run'
    durationTitle='Duration'
    xAxis={{ title: 'Time (UTC)' }}
    now={at(12)}
    rowHeight={24}
    maxChartHeight={200}
    emptyState='No runs this morning'
  />
);
ScrollingJobRuns.displayName = 'ScrollingJobRuns';

export default ScrollingJobRuns;
