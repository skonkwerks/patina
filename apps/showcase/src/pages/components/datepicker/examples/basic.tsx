import { parseDate } from '@internationalized/date';

import { DatePicker } from '@skonkwerks/patina';

const DeliveryDate = () => (
  <DatePicker
    className='w-56'
    label='Delivery date'
    defaultValue={parseDate('2026-06-15')}
  />
);
DeliveryDate.displayName = 'DeliveryDate';

export default DeliveryDate;
