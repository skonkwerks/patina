import { Sparkline, Stat, StatGroup } from '@skonkwerks/patina';

const PackingTimeStat = () => (
  <div className='flex w-48 flex-col gap-2'>
    <StatGroup layout='plain'>
      <Stat label='Time to pack' value='24 min' description='today' />
    </StatGroup>
    <Sparkline
      data={[38, 35, 36, 31, 29, 27, 24]}
      aria-label='Fell from 38 to 24 minutes over 7 days'
    />
  </div>
);
PackingTimeStat.displayName = 'PackingTimeStat';

export default PackingTimeStat;
