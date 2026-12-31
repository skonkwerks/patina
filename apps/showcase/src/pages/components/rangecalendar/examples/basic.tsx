import { parseDate } from '@internationalized/date';

import { RangeCalendar } from '@skonkwerks/patina';

const BookingPeriod = () => (
  <RangeCalendar
    aria-label='Booking period'
    defaultValue={{
      start: parseDate('2026-06-08'),
      end: parseDate('2026-06-12'),
    }}
  />
);
BookingPeriod.displayName = 'BookingPeriod';

export default BookingPeriod;
