import { CartesianChart } from '@skonkwerks/patina';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BalanceByMonth = () => (
  <CartesianChart
    aria-label='Net change in subscribers by month'
    series={[
      {
        type: 'column',
        name: 'Net change',
        data: [120, 45, -30, -62, 18, 94],
        zoneAxis: 'y',
        zones: [{ value: 0, color: 'var(--patina-clr-error)' }, {}],
      },
    ]}
    hasBaselineEmphasis
    xAxis={{ type: 'category', categories: MONTHS }}
    yAxis={{ title: 'Subscribers' }}
    emptyState='No changes'
  />
);
BalanceByMonth.displayName = 'BalanceByMonth';

export default BalanceByMonth;
