import { ColorSwatchPicker, ColorSwatchPickerItem } from '@skonkwerks/patina';

const CategoryColor = () => (
  <ColorSwatchPicker aria-label='Category color' defaultValue='#2563eb'>
    <ColorSwatchPickerItem color='#2563eb' colorName='Ocean' />
    <ColorSwatchPickerItem color='#16a34a' colorName='Forest' />
    <ColorSwatchPickerItem color='#ea580c' colorName='Dune' />
  </ColorSwatchPicker>
);
CategoryColor.displayName = 'CategoryColor';

export default CategoryColor;
