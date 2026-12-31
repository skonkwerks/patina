import { PropertyList } from '@skonkwerks/patina';

const properties = [
  { id: 'customer', label: 'Customer', value: 'Contoso' },
  { id: 'date', label: 'Date', value: 'March 4, 2026' },
  { id: 'note', label: 'Note' },
];

const OrderProperties = () => (
  <PropertyList items={properties} emptyValue='None' />
);
OrderProperties.displayName = 'OrderProperties';

export default OrderProperties;
