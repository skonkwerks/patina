import { TextField } from '@skonkwerks/patina';

const InvalidField = () => (
  <TextField
    className='w-72'
    label='Email'
    defaultValue='contoso'
    errorMessage='Enter an email address with an @'
  />
);
InvalidField.displayName = 'InvalidField';

export default InvalidField;
