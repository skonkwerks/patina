import { Chip, Header } from '@skonkwerks/patina';

const NestedHeaders = () => (
  <div className='flex flex-col gap-6'>
    <Header
      variant='section'
      level={4}
      title='Warehouse'
      badges={<Chip tone='success'>Open</Chip>}
    />
    <Header variant='section' level={4} title='Deliveries' count='(3)' />
  </div>
);
NestedHeaders.displayName = 'NestedHeaders';

export default NestedHeaders;
