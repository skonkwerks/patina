import { Avatar } from '@skonkwerks/patina';

const Avatars = () => (
  <div className='flex items-center gap-3'>
    <Avatar name='Ana Silva' size='sm' />
    <Avatar name='Ben Okafor' />
    <Avatar name='Northwind' radius='md' size='lg' />
  </div>
);
Avatars.displayName = 'Avatars';

export default Avatars;
