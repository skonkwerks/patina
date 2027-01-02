import { OneTimeCodeField } from '@skonkwerks/patina';

const IncorrectCode = () => (
  <OneTimeCodeField
    label='Verification code'
    defaultValue='480216'
    errorMessage='The code is not correct or has expired'
  />
);
IncorrectCode.displayName = 'IncorrectCode';

export default IncorrectCode;
