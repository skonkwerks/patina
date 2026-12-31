import { Button } from '@skonkwerks/patina';

const ButtonStates = () => (
  <div className='flex flex-wrap items-center gap-3'>
    <Button disabledReason='Enter a name first'>Create</Button>
    <Button isPending>Send</Button>
  </div>
);
ButtonStates.displayName = 'ButtonStates';

export default ButtonStates;
