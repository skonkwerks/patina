import { PieChart } from '@skonkwerks/patina';

const TicketsByKind = () => (
  <PieChart
    aria-label='Tickets by kind'
    series={{
      type: 'pie',
      name: 'Tickets',
      data: [
        { id: 'question', name: 'Question', y: 1_840 },
        { id: 'problem', name: 'Problem', y: 960 },
        { id: 'praise', name: 'Praise', y: 2 },
        { id: 'idea', name: 'Idea', y: 0 },
        { id: 'other', name: 'Other', y: null },
      ],
    }}
    emptyState='No tickets this week'
  />
);
TicketsByKind.displayName = 'TicketsByKind';

export default TicketsByKind;
