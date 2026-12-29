import { SegmentedBar, type SegmentedBarSegment } from '@skonkwerks/patina';

/** A week's orders by status. */
const SEGMENTS: readonly SegmentedBarSegment[] = [
  { id: 'delivered', label: 'Delivered', value: 14, tone: 'success' },
  { id: 'transit', label: 'In transit', value: 4, tone: 'info' },
  { id: 'processing', label: 'Processing', value: 6, tone: 'neutral' },
  { id: 'returned', label: 'Returned', value: 0, tone: 'error' },
];

/** The week's total, from its parts. */
const TOTAL = SEGMENTS.reduce((sum, segment) => sum + segment.value, 0);

/** The total, then the bar of its parts and the legend that names each. */
const C = () => (
  <div className='flex w-full flex-col gap-3'>
    <p className='font-semibold'>{TOTAL} orders this week</p>
    <SegmentedBar aria-label='Orders by status' segments={SEGMENTS} />
  </div>
);
C.displayName = 'PartsOfAWhole';

export default C;
