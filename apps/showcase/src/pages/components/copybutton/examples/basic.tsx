import { CopyButton } from '@skonkwerks/patina';

const OrderNumber = () => (
  <p className='flex items-center gap-1 text-sm'>
    Order SO-1041
    <CopyButton value='SO-1041' aria-label='Copy order number' hasTooltip />
  </p>
);
OrderNumber.displayName = 'OrderNumber';

export default OrderNumber;
