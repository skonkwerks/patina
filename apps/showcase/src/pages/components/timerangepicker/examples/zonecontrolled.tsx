import { useState, useSyncExternalStore } from 'react';

import { type TimeRange, TimeRangePicker } from '@skonkwerks/patina';

const STORAGE_KEY = 'shop.timezone';

/** The stored text, and nothing on a server, which has no storage. Only this component changes it. */
const useStored = () =>
  useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(STORAGE_KEY),
    () => null,
  );

const SavedTimeZone = () => {
  const [range, setRange] = useState<TimeRange | null>(null);
  const stored = useStored();
  const [changed, setChanged] = useState<string | null>(null);
  const timeZone = stored === 'UTC' ? 'UTC' : 'local';
  return (
    <TimeRangePicker
      className='w-120 max-w-full'
      label='Time range'
      ranges='absolute'
      timeZone={changed ?? timeZone}
      onTimeZoneChange={(next) => {
        setChanged(next);
        localStorage.setItem(STORAGE_KEY, next);
      }}
      value={range}
      onChange={setRange}
    />
  );
};
SavedTimeZone.displayName = 'SavedTimeZone';

export default SavedTimeZone;
