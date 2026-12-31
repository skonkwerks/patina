import {
  Button,
  Dialog,
  DialogCancel,
  DialogModal,
  DialogTrigger,
  TextField,
} from '@skonkwerks/patina';

const RenameDialog = () => (
  <DialogTrigger>
    <Button>Rename</Button>
    <DialogModal>
      <Dialog title='Rename file' closeLabel='Close'>
        {({ close }) => (
          <div className='flex flex-col gap-4'>
            <TextField label='Name' defaultValue='Harbor.jpg' />
            <div className='flex justify-end gap-2'>
              <DialogCancel>Cancel</DialogCancel>
              <Button variant='solid' tone='primary' onPress={() => close()}>
                Rename
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </DialogModal>
  </DialogTrigger>
);
RenameDialog.displayName = 'RenameDialog';

export default RenameDialog;
