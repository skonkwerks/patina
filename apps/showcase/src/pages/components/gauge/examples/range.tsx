import { Gauge } from '@skonkwerks/patina';

const MemoryInUse = () => (
  <Gauge
    label='Memory'
    tone='neutral'
    value={15.3}
    maxValue={32}
    valueLabel='15.3 of 32 GiB'
  />
);
MemoryInUse.displayName = 'MemoryInUse';

export default MemoryInUse;
