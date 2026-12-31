import { Chip } from '@skonkwerks/patina';

const OrderStates = () => (
  <div className='flex flex-wrap gap-2'>
    <Chip>Draft</Chip>
    <Chip tone='info'>Processing</Chip>
    <Chip tone='success'>Delivered</Chip>
    <Chip tone='warning'>Delayed</Chip>
    <Chip tone='error'>Returned</Chip>
  </div>
);
OrderStates.displayName = 'OrderStates';

export default OrderStates;
