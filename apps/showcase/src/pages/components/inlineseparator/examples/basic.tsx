import { InlineSeparator } from '@skonkwerks/patina';

const OrderSummary = () => (
  <div className='flex items-center gap-2 text-sm'>
    <span>Order 1042</span>
    <InlineSeparator />
    <span>Contoso</span>
    <InlineSeparator mark='dot' />
    <span>$1,250.00</span>
  </div>
);
OrderSummary.displayName = 'OrderSummary';

export default OrderSummary;
