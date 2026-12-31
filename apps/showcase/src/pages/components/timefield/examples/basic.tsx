import { Time } from '@internationalized/date';

import { TimeField } from '@skonkwerks/patina';

const StartTime = () => (
  <TimeField
    className='w-56'
    label='Start time'
    defaultValue={new Time(9, 30)}
  />
);
StartTime.displayName = 'StartTime';

export default StartTime;
