import { Sparkline, Stat, StatGroup } from '@skonkwerks/patina';

import { SITE_LOCALE } from '../../../lib/locale.js';

/** The week's revenue, in dollars without cents. */
const revenue = new Intl.NumberFormat(SITE_LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(12_480);

/**
 * Figures over the trends that led to them: a day's count over the week's columns, a time over its
 * line, an amount over its wash. Each sparkline marks its latest value, the figure above it, and
 * says its trend in words.
 */
const C = () => (
  <div className='grid w-full gap-x-10 gap-y-6 sm:grid-cols-3'>
    <div className='flex flex-col gap-2'>
      <StatGroup layout='plain'>
        <Stat label='Orders' value={17} description='today' />
      </StatGroup>
      <Sparkline
        variant='column'
        data={[12, 18, 9, 22, 15, 4, 17]}
        aria-label='17 orders today; between 4 and 22 a day this week'
      />
    </div>
    <div className='flex flex-col gap-2'>
      <StatGroup layout='plain'>
        <Stat label='Time to pack, p50' value='24 min' description='today' />
      </StatGroup>
      <Sparkline
        data={[38, 35, 36, 31, 29, 27, 24]}
        aria-label='Fell from 38 to 24 minutes over 7 days'
      />
    </div>
    <div className='flex flex-col gap-2'>
      <StatGroup layout='plain'>
        <Stat label='Revenue' value={revenue} description='this week' />
      </StatGroup>
      <Sparkline
        variant='area'
        data={[1350, 1520, 1480, 1790, 1960, 2010, 2370]}
        aria-label='Rose from $1,350 to $2,370 a day over 7 days'
      />
    </div>
  </div>
);
C.displayName = 'FigureTrends';

export default C;
