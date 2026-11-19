import { Chip, Gauge, ProgressBar } from '@skonkwerks/patina';

import PreviewCard from './previewcard.js';

/** Chips in each tone, a gauge, and a progress bar. */
const C = () => (
  <PreviewCard
    title='Status'
    href='/components/status'
    linkLabel='Every status'
  >
    <div className='flex flex-wrap gap-2'>
      <Chip tone='success'>On track</Chip>
      <Chip tone='warning'>At risk</Chip>
      <Chip tone='error'>Blocked</Chip>
      <Chip tone='info'>In review</Chip>
      <Chip>Done</Chip>
    </div>
    <div className='flex items-center gap-6'>
      <Gauge label='Done' tone='success' value={72} />
      <Gauge label='Budget' tone='warning' value={91} />
      <div className='flex min-w-0 flex-1 flex-col gap-1 text-sm'>
        <span>Uploading 3 files</span>
        <ProgressBar aria-label='Uploading 3 files' value={45} />
      </div>
    </div>
  </PreviewCard>
);
C.displayName = 'PreviewStatus';

export default C;
