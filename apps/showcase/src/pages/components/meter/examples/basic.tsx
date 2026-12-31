import { Meter } from '@skonkwerks/patina';

const StorageMeters = () => (
  <div className='flex w-72 flex-col gap-4'>
    <Meter label='Photos' tone='info' value={42} />
    <Meter
      label='Backups'
      tone='warning'
      value={91}
      valueLabel='91%, nearly full'
    />
  </div>
);
StorageMeters.displayName = 'StorageMeters';

export default StorageMeters;
