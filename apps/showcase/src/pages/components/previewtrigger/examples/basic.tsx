import {
  Avatar,
  Button,
  Link,
  Popover,
  PreviewTrigger,
} from '@skonkwerks/patina';

const OrderOwner = () => (
  <p className='text-sm'>
    Order SO-1041 is handled by{' '}
    <PreviewTrigger>
      <Link href='/components/previewtrigger'>Ada Park</Link>
      <Popover aria-label='Ada Park' className='w-72 p-4 text-sm'>
        <div className='flex flex-col gap-3'>
          <div className='flex items-center gap-3'>
            <Avatar name='Ada Park' />
            <div>
              <p className='font-medium'>Ada Park</p>
              <p className='text-overlay-foreground-muted'>
                Purchasing, Northwind
              </p>
            </div>
          </div>
          <p>12 open orders. Usually answers within an hour.</p>
          <Button size='sm'>Send a message</Button>
        </div>
      </Popover>
    </PreviewTrigger>
    .
  </p>
);
OrderOwner.displayName = 'OrderOwner';

export default OrderOwner;
