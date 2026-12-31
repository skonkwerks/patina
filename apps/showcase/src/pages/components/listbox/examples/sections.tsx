import { ListBox, ListBoxItem, ListBoxSection } from '@skonkwerks/patina';

const Fonts = () => (
  <ListBox
    aria-label='Font'
    className='w-60'
    selectionMode='single'
    defaultSelectedKeys={['inter']}
  >
    <ListBoxSection title='Sans serif'>
      <ListBoxItem id='inter'>Inter</ListBoxItem>
      <ListBoxItem id='roboto'>Roboto</ListBoxItem>
    </ListBoxSection>
    <ListBoxSection title='Serif'>
      <ListBoxItem id='lora'>Lora</ListBoxItem>
    </ListBoxSection>
  </ListBox>
);
Fonts.displayName = 'Fonts';

export default Fonts;
