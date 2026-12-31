import { SegmentedBar } from '@skonkwerks/patina';

const StorageByUse = () => (
  <SegmentedBar
    aria-label='Storage by use'
    formatValue={(gigabytes) => `${String(gigabytes)} GB`}
    segments={[
      { id: 'used', label: 'Used', value: 320, tone: 'info' },
      { id: 'reserved', label: 'Reserved', value: 80, tone: 'warning' },
      { id: 'free', label: 'Free', value: 112, tone: 'neutral' },
    ]}
  />
);
StorageByUse.displayName = 'StorageByUse';

export default StorageByUse;
