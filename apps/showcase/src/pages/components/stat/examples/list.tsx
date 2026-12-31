import { Stat, StatGroup } from '@skonkwerks/patina';

const StatList = () => (
  <StatGroup layout='list' className='max-w-sm'>
    <Stat label='Web orders' value={842} />
    <Stat label='Store orders' value={470} />
    <Stat label='Phone orders' value={0} />
  </StatGroup>
);
StatList.displayName = 'StatList';

export default StatList;
