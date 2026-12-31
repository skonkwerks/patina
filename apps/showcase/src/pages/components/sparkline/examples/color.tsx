import { Sparkline } from '@skonkwerks/patina';

const FailedOrders = () => (
  <div className='w-48'>
    <Sparkline
      variant='column'
      data={[1, 0, 2, 1, 3, 4, 7]}
      color='var(--patina-clr-error)'
      height={48}
      aria-label='Rose from 1 to 7 failed orders a day over 7 days'
    />
  </div>
);
FailedOrders.displayName = 'FailedOrders';

export default FailedOrders;
