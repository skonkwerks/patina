import { Sparkline } from '@skonkwerks/patina';

const Availability = () => (
  <div className='w-48'>
    <Sparkline
      data={[98, 97, 99, 98, 96, 98, 99]}
      min={0}
      max={100}
      aria-label='Between 96% and 99% over 7 days'
    />
  </div>
);
Availability.displayName = 'Availability';

export default Availability;
