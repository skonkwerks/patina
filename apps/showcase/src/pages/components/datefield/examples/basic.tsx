import { parseDate } from '@internationalized/date';

import { DateField } from '@skonkwerks/patina';

const InvoiceDate = () => (
  <DateField
    className='w-56'
    label='Invoice date'
    defaultValue={parseDate('2026-06-15')}
  />
);
InvoiceDate.displayName = 'InvoiceDate';

export default InvoiceDate;
