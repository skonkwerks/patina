import { Separator } from '@skonkwerks/patina';

const Sections = () => (
  <div className='flex w-64 flex-col gap-3 text-sm'>
    <p>Orders</p>
    <Separator />
    <p>Invoices</p>
  </div>
);
Sections.displayName = 'Sections';

export default Sections;
