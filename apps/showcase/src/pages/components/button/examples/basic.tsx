import { Button } from '@skonkwerks/patina';

const Buttons = () => (
  <div className='flex flex-wrap items-center gap-3'>
    <Button variant='solid' tone='primary'>
      Save
    </Button>
    <Button>Duplicate</Button>
    <Button variant='ghost'>Cancel</Button>
    <Button tone='destructive'>Delete</Button>
  </div>
);
Buttons.displayName = 'Buttons';

export default Buttons;
