import { Button, Dialog, DialogTrigger, Popover } from '@skonkwerks/patina';

const StorageInfo = () => (
  <DialogTrigger>
    <Button>Storage</Button>
    <Popover placement='bottom start'>
      <Dialog title='Storage' closeLabel='Close'>
        <p className='text-sm'>12.4 GB of 50 GB used.</p>
      </Dialog>
    </Popover>
  </DialogTrigger>
);
StorageInfo.displayName = 'StorageInfo';

export default StorageInfo;
