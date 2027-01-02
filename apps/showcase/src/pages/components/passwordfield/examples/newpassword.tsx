import { useState } from 'react';

import { Button, Form, PasswordField } from '@skonkwerks/patina';

const NewPassword = () => {
  const [password, setPassword] = useState('');
  const [hasSaved, setHasSaved] = useState(false);
  return (
    <Form
      className='w-72'
      onSubmit={() => setHasSaved(true)}
      actions={
        <Button type='submit' variant='solid' tone='primary'>
          Change password
        </Button>
      }
    >
      <PasswordField
        label='New password'
        description='At least 12 characters'
        autoComplete='new-password'
        isRequired
        value={password}
        onChange={setPassword}
        validate={(value) =>
          value.length < 12 ? 'Enter at least 12 characters' : undefined
        }
      />
      <PasswordField
        label='Confirm new password'
        autoComplete='new-password'
        isRequired
        validate={(value) =>
          value === password ? undefined : 'The passwords do not match'
        }
        validationDependencies={[password]}
      />
      <p role='status' className='text-sm'>
        {hasSaved && 'Password changed'}
      </p>
    </Form>
  );
};
NewPassword.displayName = 'NewPassword';

export default NewPassword;
