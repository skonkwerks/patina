import { Sparkline } from '@skonkwerks/patina';

const SparklineVariants = () => (
  <div className='grid gap-6 sm:grid-cols-3'>
    <Sparkline
      variant='line'
      data={[38, 35, 36, 31, 29, 27, 24]}
      aria-label='Fell from 38 to 24 minutes over 7 days'
    />
    <Sparkline
      variant='area'
      data={[1350, 1520, 1480, 1790, 1960, 2010, 2370]}
      aria-label='Rose from $1,350 to $2,370 a day over 7 days'
    />
    <Sparkline
      variant='column'
      data={[12, 18, 9, 22, 15, 4, 17]}
      aria-label='Between 4 and 22 orders a day over 7 days'
    />
  </div>
);
SparklineVariants.displayName = 'SparklineVariants';

export default SparklineVariants;
