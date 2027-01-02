import { MaskPainter } from '@skonkwerks/patina';

/** A picture to paint an area of. */
const HarborMask = () => (
  <MaskPainter
    src='/media/harbor.svg'
    alt='Two sailboats in a harbor, under a lighthouse'
    aria-label='Area to select'
  />
);
HarborMask.displayName = 'HarborMask';

export default HarborMask;
