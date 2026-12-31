import { parseDate } from '@internationalized/date';

import { Calendar } from '@skonkwerks/patina';

const AppointmentDate = () => (
  <Calendar
    aria-label='Appointment date'
    defaultValue={parseDate('2026-06-15')}
  />
);
AppointmentDate.displayName = 'AppointmentDate';

export default AppointmentDate;
