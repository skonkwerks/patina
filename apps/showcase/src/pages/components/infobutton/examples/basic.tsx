import { DialogTrigger, InfoButton, Popover } from '@skonkwerks/patina';

const ShippingHelp = () => (
  <div className='flex items-center gap-1 text-sm'>
    <span>Shipping</span>
    <DialogTrigger>
      <InfoButton aria-label='Help with shipping' />
      <Popover aria-label='Shipping'>
        <p className='text-sm'>Orders are shipped within two days.</p>
      </Popover>
    </DialogTrigger>
  </div>
);
ShippingHelp.displayName = 'ShippingHelp';

export default ShippingHelp;
