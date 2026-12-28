import { Avatar } from '@skonkwerks/patina';

/**
 * Avatars one by one: the three sizes and a rounded square, initials and the person icon where
 * there is no picture, a dot for something waiting, and a presence in each of its shapes.
 */
const C = () => (
  <div className='flex flex-col gap-6'>
    <div className='flex flex-wrap items-end gap-4'>
      <Avatar name='Ana Silva' src='/media/people/ana.svg' size='sm' />
      <Avatar name='Ben Okafor' src='/media/people/ben.svg' />
      <Avatar name='Chen Wei' src='/media/people/chen.svg' size='lg' />
      <Avatar
        name='Patina Labs'
        src='/media/people/operations.svg'
        size='lg'
        radius='md'
      />
    </div>
    <div className='flex flex-wrap items-center gap-4'>
      <Avatar name='Dana Reyes' size='lg' />
      <Avatar name='Cher' size='lg' />
      <Avatar name='Élodie Dupont' size='lg' />
      <Avatar name='Patina Labs' initials='PL' size='lg' radius='md' />
      <Avatar name='Guest' initials='' size='lg' />
    </div>
    <div className='flex flex-wrap items-center gap-4'>
      <Avatar
        name='Ana Silva'
        src='/media/people/ana.svg'
        size='lg'
        dot={{ tone: 'error', label: '3 unread' }}
      />
      <Avatar
        name='Ben Okafor'
        src='/media/people/ben.svg'
        size='lg'
        dot={{ tone: 'success', label: 'Online', placement: 'bottom end' }}
      />
      <Avatar
        name='Chen Wei'
        size='lg'
        dot={{
          tone: 'warning',
          label: 'Away',
          shape: 'crescent',
          placement: 'bottom end',
        }}
      />
      <Avatar
        name='Dana Reyes'
        src='/media/people/dana.svg'
        size='lg'
        dot={{
          tone: 'error',
          label: 'Busy',
          shape: 'bar',
          placement: 'bottom end',
        }}
      />
      <Avatar
        name='Eli Novak'
        size='lg'
        dot={{
          tone: 'neutral',
          label: 'Offline',
          shape: 'ring',
          placement: 'bottom end',
        }}
      />
    </div>
  </div>
);
C.displayName = 'Avatars';

export default C;
