import { Chip, StateDetails } from '@skonkwerks/patina';

const FailedDelivery = () => (
  <div className='flex items-center gap-2'>
    <Chip tone='error'>Failed</Chip>
    <StateDetails aria-label='Why it failed' tone='error'>
      The address does not exist. Correct it and send the order again.
    </StateDetails>
  </div>
);
FailedDelivery.displayName = 'FailedDelivery';

export default FailedDelivery;
