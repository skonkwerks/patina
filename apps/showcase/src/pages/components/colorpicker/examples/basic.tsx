import { ColorPicker } from '@skonkwerks/patina';

const BrandColor = () => (
  <ColorPicker label='Brand color' hexFieldLabel='Hex' defaultValue='#2563eb' />
);
BrandColor.displayName = 'BrandColor';

export default BrandColor;
