import { getLocalTimeZone, today } from '@internationalized/date';

import { DatePicker, NumberField } from '@skonkwerks/patina';

import PreviewCard from './previewcard.js';

/** A date picker two weeks out, and a number field that formats money. */
const C = () => (
  <PreviewCard
    title='Dates and numbers'
    href='/components/dates'
    linkLabel='Every date and time'
  >
    <DatePicker
      label='Launch date'
      defaultValue={today(getLocalTimeZone()).add({ weeks: 2 })}
    />
    <NumberField
      label='Budget'
      defaultValue={12000}
      step={500}
      formatOptions={{
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }}
    />
  </PreviewCard>
);
C.displayName = 'PreviewDates';

export default C;
