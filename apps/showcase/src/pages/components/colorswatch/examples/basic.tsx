import { ColorSwatch } from '@skonkwerks/patina';

const Swatches = () => (
  <div className='flex items-center gap-3'>
    <ColorSwatch color='#2563eb' size='sm' />
    <ColorSwatch color='#16a34a' />
    <ColorSwatch color='rgba(220, 38, 38, 0.5)' size='lg' />
  </div>
);
Swatches.displayName = 'Swatches';

export default Swatches;
