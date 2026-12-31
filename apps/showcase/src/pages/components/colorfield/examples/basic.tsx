import { ColorField } from '@skonkwerks/patina';

const AccentColor = () => (
  <ColorField className='w-56' label='Accent color' defaultValue='#2563eb' />
);
AccentColor.displayName = 'AccentColor';

export default AccentColor;
