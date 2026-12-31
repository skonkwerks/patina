import { Spinner } from '@skonkwerks/patina';

const Spinners = () => (
  <div className='flex items-center gap-4'>
    <Spinner aria-label='Loading' />
    <Spinner aria-label='Loading the report' className='size-8' />
  </div>
);
Spinners.displayName = 'Spinners';

export default Spinners;
