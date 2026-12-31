import { Stat, StatGroup } from '@skonkwerks/patina';

const revenue = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
}).format(1_248_000);
const returnRate = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
}).format(0.021);

const FormattedStats = () => (
  <StatGroup>
    <Stat label='Revenue' value={revenue} description='this year' />
    <Stat label='Return rate' value={returnRate} description='this year' />
    <Stat label='Time to pack' value='24 min' description='median' />
  </StatGroup>
);
FormattedStats.displayName = 'FormattedStats';

export default FormattedStats;
