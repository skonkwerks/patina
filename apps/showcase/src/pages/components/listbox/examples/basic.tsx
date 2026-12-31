import { ListBox, ListBoxItem } from '@skonkwerks/patina';

const Columns = () => (
  <ListBox
    aria-label='Visible columns'
    className='w-60'
    selectionMode='multiple'
    defaultSelectedKeys={['date', 'total']}
  >
    <ListBoxItem id='date'>Date</ListBoxItem>
    <ListBoxItem id='customer'>Customer</ListBoxItem>
    <ListBoxItem id='total'>Total</ListBoxItem>
  </ListBox>
);
Columns.displayName = 'Columns';

export default Columns;
