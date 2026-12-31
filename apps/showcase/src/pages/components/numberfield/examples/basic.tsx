import { NumberField } from '@skonkwerks/patina';

const PriceField = () => (
  <NumberField
    className='w-56'
    label='Price'
    defaultValue={25}
    minValue={0}
    formatOptions={{ style: 'currency', currency: 'USD' }}
  />
);
PriceField.displayName = 'PriceField';

export default PriceField;
