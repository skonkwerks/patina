import { Button, Dialog, DialogModal, DialogTrigger } from '@skonkwerks/patina';

const DetailsPanel = () => (
  <DialogTrigger>
    <Button>Show details</Button>
    <DialogModal placement='right'>
      <Dialog title='Order 1042' description='Contoso' closeLabel='Close'>
        <p className='text-sm'>Shipped on June 15.</p>
      </Dialog>
    </DialogModal>
  </DialogTrigger>
);
DetailsPanel.displayName = 'DetailsPanel';

export default DetailsPanel;
