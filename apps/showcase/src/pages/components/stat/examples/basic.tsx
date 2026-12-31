import { Stat, StatGroup } from '@skonkwerks/patina';

const OrderStats = () => (
  <StatGroup>
    <Stat label='Orders' value={1312} description='this month' />
    <Stat label='Customers' value={864} description='this month' />
    <Stat label='Returns' value={27} description='in the last 7 days' />
  </StatGroup>
);
OrderStats.displayName = 'OrderStats';

export default OrderStats;
