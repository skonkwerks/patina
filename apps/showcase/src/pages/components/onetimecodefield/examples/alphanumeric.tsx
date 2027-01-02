import { OneTimeCodeField } from '@skonkwerks/patina';

const RecoveryCode = () => (
  <OneTimeCodeField
    label='Recovery code'
    length={8}
    characters='alphanumeric'
    autoComplete='off'
  />
);
RecoveryCode.displayName = 'RecoveryCode';

export default RecoveryCode;
