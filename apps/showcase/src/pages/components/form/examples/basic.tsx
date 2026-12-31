import { useState } from 'react';

import { Button, Form, TextField } from '@skonkwerks/patina';

const CustomerForm = () => {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('none');
  return (
    <Form
      className='w-80'
      onSubmit={() => setSaved(name)}
      actions={
        <Button type='submit' variant='solid' tone='primary'>
          Save
        </Button>
      }
    >
      <TextField label='Name' isRequired value={name} onChange={setName} />
      <p role='status' className='text-sm'>
        Saved: {saved}
      </p>
    </Form>
  );
};
CustomerForm.displayName = 'CustomerForm';

export default CustomerForm;
