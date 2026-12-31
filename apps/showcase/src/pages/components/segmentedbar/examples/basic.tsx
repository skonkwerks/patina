import { SegmentedBar } from '@skonkwerks/patina';

const OrdersByStatus = () => (
  <SegmentedBar
    aria-label='Orders by status'
    segments={[
      { id: 'delivered', label: 'Delivered', value: 14, tone: 'success' },
      { id: 'transit', label: 'In transit', value: 4, tone: 'info' },
      { id: 'processing', label: 'Processing', value: 6, tone: 'neutral' },
      { id: 'returned', label: 'Returned', value: 0, tone: 'error' },
    ]}
  />
);
OrdersByStatus.displayName = 'OrdersByStatus';

export default OrdersByStatus;
