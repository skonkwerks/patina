import { useState } from 'react';

import { Button, Form, PasswordField, TextField } from '@skonkwerks/patina';

const SignIn = () => {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  return (
    <Form
      className='w-72'
      onSubmit={() => setHasSubmitted(true)}
      actions={
        <Button type='submit' variant='solid' tone='primary'>
          Sign in
        </Button>
      }
    >
      <TextField
        label='Email'
        type='email'
        autoComplete='username'
        isRequired
        validate={(value) =>
          /@.+\../.test(value)
            ? undefined
            : 'Enter an email address, such as name@example.com'
        }
      />
      <PasswordField label='Password' isRequired />
      <p role='status' className='text-sm'>
        {hasSubmitted && 'Submitted'}
      </p>
    </Form>
  );
};
SignIn.displayName = 'SignIn';

export default SignIn;
