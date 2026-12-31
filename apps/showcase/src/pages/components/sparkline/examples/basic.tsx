import { Sparkline } from '@skonkwerks/patina';

const PackingTime = () => (
  <div className='w-48'>
    <Sparkline
      data={[38, 35, 36, 31, 29, 27, 24]}
      aria-label='Fell from 38 to 24 minutes over 7 days'
    />
  </div>
);
PackingTime.displayName = 'PackingTime';

export default PackingTime;
