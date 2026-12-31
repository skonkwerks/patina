import { TextField } from '@skonkwerks/patina';

const NameField = () => (
  <TextField
    className='w-72'
    label='Name'
    description='Displayed on invoices.'
    placeholder='Contoso'
  />
);
NameField.displayName = 'NameField';

export default NameField;
