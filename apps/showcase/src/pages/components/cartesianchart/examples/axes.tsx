import { CartesianChart } from '@skonkwerks/patina';

const ResponseSizes = () => (
  <CartesianChart
    aria-label='Response time by payload size'
    series={[
      {
        type: 'line',
        name: 'p95',
        data: [
          { x: 1, y: 12 },
          { x: 10, y: 18 },
          { x: 100, y: 65 },
          { x: 1_000, y: 420 },
          { x: 10_000, y: 3_900 },
        ],
      },
    ]}
    xAxis={{
      type: 'logarithmic',
      title: 'Payload',
      valueFormatter: (size) => `${size.toLocaleString('en')} KB`,
    }}
    yAxis={{
      type: 'logarithmic',
      title: 'Response time',
      min: 10,
      max: 10_000,
      valueFormatter: (time) =>
        time < 1_000 ? `${String(time)} ms` : `${String(time / 1_000)} s`,
    }}
    emptyState='No requests in this range'
  />
);
ResponseSizes.displayName = 'ResponseSizes';

export default ResponseSizes;
