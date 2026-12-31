import { Pipeline } from '@skonkwerks/patina';

const TimeByStage = () => (
  <Pipeline
    aria-label='Time at each stage'
    stages={[
      {
        id: 'placed',
        label: 'Placed',
        value: '12 min',
        description: 'median wait',
      },
      {
        id: 'packed',
        label: 'Packed',
        value: '1.5 h',
        description: 'median wait',
      },
      {
        id: 'returned',
        label: 'Returned',
        value: null,
        description: 'median wait',
      },
    ]}
  />
);
TimeByStage.displayName = 'TimeByStage';

export default TimeByStage;
