import { ListBoxItem, Select } from '@skonkwerks/patina';

const LoadingSelect = () => (
  <Select
    className='w-64'
    label='Region'
    items={[]}
    isPending
    pendingText='Loading regions'
  >
    {({ name }: { id: string; name: string }) => (
      <ListBoxItem>{name}</ListBoxItem>
    )}
  </Select>
);
LoadingSelect.displayName = 'LoadingSelect';

export default LoadingSelect;
