import { Stat, StatGroup } from '@skonkwerks/patina';

const StatSizes = () => (
  <StatGroup>
    <Stat label='Small' value={312} size='sm' />
    <Stat label='Medium' value={312} size='md' />
    <Stat label='Large' value={312} size='lg' />
  </StatGroup>
);
StatSizes.displayName = 'StatSizes';

export default StatSizes;
