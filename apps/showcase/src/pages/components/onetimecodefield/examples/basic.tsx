import { useState } from 'react';

import { OneTimeCodeField } from '@skonkwerks/patina';

const VerificationCode = () => {
  const [code, setCode] = useState('none');
  return (
    <div className='flex flex-col gap-2'>
      <OneTimeCodeField
        label='Verification code'
        description='Sent to the phone number ending in 42'
        onComplete={setCode}
      />
      <p role='status' className='text-sm'>
        Complete code: {code}
      </p>
    </div>
  );
};
VerificationCode.displayName = 'VerificationCode';

export default VerificationCode;
