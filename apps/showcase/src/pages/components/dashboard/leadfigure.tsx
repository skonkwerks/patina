import { Stat, StatGroup } from '@skonkwerks/patina';

/** The figure that matters most, large, beside the rest as a list. */
const C = () => (
  <div className='flex w-full flex-wrap items-center gap-x-12 gap-y-5'>
    <StatGroup layout='plain' className='flex-1 basis-44'>
      <Stat
        label='Orders to pack'
        value={6}
        description='since this morning'
        size='lg'
      />
    </StatGroup>
    <StatGroup layout='list' className='flex-1 basis-60'>
      <Stat label='Packed' value={0} />
      <Stat label='Shipped today' value={0} />
      <Stat label='Next pickup' value={null} emptyText='No pickup booked' />
    </StatGroup>
  </div>
);
C.displayName = 'LeadFigure';

export default C;
