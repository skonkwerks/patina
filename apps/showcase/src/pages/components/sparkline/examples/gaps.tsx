import { Sparkline } from '@skonkwerks/patina';

const MissingReadings = () => (
  <div className='grid gap-6 sm:grid-cols-2'>
    <Sparkline
      data={[18, 19, null, 22, null, 21, 20, 23]}
      aria-label='Rose from 18 to 23 degrees, with two readings missing'
    />
    <Sparkline
      data={[
        { x: 0, y: 18 },
        { x: 1, y: 21 },
        { x: 6, y: 20 },
        { x: 10, y: 23 },
      ]}
      aria-label='Rose from 18 to 23 degrees over 10 hours'
    />
  </div>
);
MissingReadings.displayName = 'MissingReadings';

export default MissingReadings;
