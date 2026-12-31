import { LoadStatus } from '@skonkwerks/patina';

const LoadingOrders = () => (
  <LoadStatus failure={undefined} pendingText='Loading orders' />
);
LoadingOrders.displayName = 'LoadingOrders';

export default LoadingOrders;
