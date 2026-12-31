import { ComboBox, ListBoxItem } from '@skonkwerks/patina';

const countries = [
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Denmark',
  'Finland',
  'France',
].map((name) => ({ id: name, name }));

const CountryField = () => (
  <ComboBox
    className='w-64'
    label='Country'
    defaultItems={countries}
    noMatchesLabel='No countries match'
  >
    {({ name }) => <ListBoxItem>{name}</ListBoxItem>}
  </ComboBox>
);
CountryField.displayName = 'CountryField';

export default CountryField;
