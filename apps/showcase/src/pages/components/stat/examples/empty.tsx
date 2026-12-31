import { Stat, StatGroup } from '@skonkwerks/patina';

const EmptyStats = () => (
  <StatGroup>
    <Stat label='Returns' value={0} />
    <Stat label='Next delivery' value={null} emptyText='None scheduled' />
    <Stat label='Longest delay' value='0 days' isMuted />
  </StatGroup>
);
EmptyStats.displayName = 'EmptyStats';

export default EmptyStats;
