import {
  Button,
  Dialog,
  DialogCancel,
  DialogModal,
  DialogTrigger,
  TextField,
} from '@skonkwerks/patina';

const properties = ['Name', 'Owner', 'Client', 'Budget', 'Region', 'Notes'];

/** The modal drawer: a set of fields about one thing, the window's full height at the right edge. */
const C = () => (
  <DialogTrigger>
    <Button>Edit properties</Button>
    <DialogModal placement='right'>
      <Dialog title='Project properties' closeLabel='Close'>
        {properties.map((property) => (
          <TextField key={property} label={property} />
        ))}
        <div className='flex justify-end gap-2'>
          <DialogCancel>Cancel</DialogCancel>
          <Button variant='solid' tone='primary' slot='close'>
            Save
          </Button>
        </div>
      </Dialog>
    </DialogModal>
  </DialogTrigger>
);

C.displayName = 'PropertiesDrawer';
export default C;
