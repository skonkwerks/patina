import { parseDate } from '@internationalized/date';

import { DateRangePicker } from '@skonkwerks/patina';

const ReportPeriod = () => (
  <DateRangePicker
    className='w-80'
    label='Report period'
    defaultValue={{
      start: parseDate('2026-06-01'),
      end: parseDate('2026-06-15'),
    }}
  />
);
ReportPeriod.displayName = 'ReportPeriod';

export default ReportPeriod;
