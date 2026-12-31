import { PropertyList } from '@skonkwerks/patina';

const properties = [
  { id: 'customer', label: 'Customer', value: 'Contoso' },
  { id: 'date', label: 'Date', value: 'March 4, 2026' },
  { id: 'note', label: 'Note' },
];

const StackedProperties = () => (
  <PropertyList
    layout='stacked'
    items={properties}
    emptyValue='None'
    className='w-48'
  />
);
StackedProperties.displayName = 'StackedProperties';

export default StackedProperties;
