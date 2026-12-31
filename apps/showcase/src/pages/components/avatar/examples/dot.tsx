import { Avatar } from '@skonkwerks/patina';

const Presence = () => (
  <div className='flex items-center gap-4'>
    <Avatar
      name='Ana Silva'
      size='lg'
      dot={{ tone: 'success', label: 'Online', placement: 'bottom end' }}
    />
    <Avatar
      name='Ben Okafor'
      size='lg'
      dot={{
        tone: 'warning',
        shape: 'crescent',
        label: 'Away',
        placement: 'bottom end',
      }}
    />
    <Avatar
      name='Chen Wei'
      size='lg'
      dot={{
        tone: 'neutral',
        shape: 'ring',
        label: 'Offline',
        placement: 'bottom end',
      }}
    />
  </div>
);
Presence.displayName = 'Presence';

export default Presence;
