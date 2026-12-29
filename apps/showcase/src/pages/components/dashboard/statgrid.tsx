import { Stat, StatGroup } from '@skonkwerks/patina';

import { SITE_LOCALE } from '../../../lib/locale.js';

/** The month's revenue, in dollars without cents. */
const revenue = new Intl.NumberFormat(SITE_LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(12_480);

/**
 * Independent figures of equal weight in a grid: a currency the caller formats, a count, a zero,
 * and a missing value under a long label, each at its full size.
 */
const C = () => (
  <StatGroup className='w-full'>
    <Stat label='Revenue' value={revenue} description='this month' />
    <Stat label='Orders' value={312} description='this month' />
    <Stat label='Returns' value={0} description='in the last 7 days' />
    <Stat
      label='Average time from placing an order to its delivery'
      value={null}
      description='over the last 30 days'
      emptyText='No deliveries yet'
    />
  </StatGroup>
);
C.displayName = 'StatGrid';

export default C;
