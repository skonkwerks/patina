import { ListBoxItem, Select } from '@skonkwerks/patina';

const regions = [
  { id: 'eu', name: 'Europe' },
  { id: 'na', name: 'North America' },
  { id: 'ap', name: 'Asia Pacific' },
];

const RegionSelect = () => (
  <Select className='w-64' label='Region' items={regions} defaultValue='eu'>
    {({ name }) => <ListBoxItem>{name}</ListBoxItem>}
  </Select>
);
RegionSelect.displayName = 'RegionSelect';

export default RegionSelect;
