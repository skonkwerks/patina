import { useState } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

const ReportDates = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'absolute',
    startDate: '2026-11-23',
    endDate: '2026-12-06',
  });
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Report dates'
      ranges='absolute'
      isDateOnly
      value={range}
      onChange={setRange}
    />
  );
};
ReportDates.displayName = 'ReportDates';

export default ReportDates;
