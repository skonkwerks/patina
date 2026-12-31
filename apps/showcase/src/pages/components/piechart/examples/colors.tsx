import { PieChart } from '@skonkwerks/patina';

const DeliveriesByOutcome = () => (
  <PieChart
    aria-label='Deliveries by outcome'
    series={{
      type: 'donut',
      name: 'Deliveries',
      data: [
        {
          id: 'ontime',
          name: 'On time',
          y: 312,
          color: 'var(--patina-clr-success)',
        },
        {
          id: 'late',
          name: 'Late',
          y: 41,
          color: 'var(--patina-clr-warning)',
        },
        {
          id: 'failed',
          name: 'Failed',
          y: 17,
          color: 'var(--patina-clr-error)',
        },
      ],
    }}
    emptyState='No deliveries today'
  />
);
DeliveriesByOutcome.displayName = 'DeliveriesByOutcome';

export default DeliveriesByOutcome;
