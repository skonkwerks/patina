import { Pipeline } from '@skonkwerks/patina';

const OrdersByStage = () => (
  <Pipeline
    aria-label='Orders by stage'
    stages={[
      { id: 'placed', label: 'Placed', value: 6 },
      { id: 'packed', label: 'Packed', value: 0 },
      { id: 'shipped', label: 'Shipped', value: 14 },
    ]}
  />
);
OrdersByStage.displayName = 'OrdersByStage';

export default OrdersByStage;
