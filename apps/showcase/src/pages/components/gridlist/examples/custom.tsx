import { GridList, GridListItem } from '@skonkwerks/patina';

const JobList = () => (
  <GridList
    aria-label='Jobs'
    className='w-full'
    selectionMode='multiple'
    emptyState={{ title: 'No jobs' }}
  >
    <GridListItem id='export' textValue='Export'>
      <span className='text-sm'>Export</span>
    </GridListItem>
    <GridListItem id='import' textValue='Import'>
      <span className='text-sm'>Import</span>
    </GridListItem>
  </GridList>
);
JobList.displayName = 'JobList';

export default JobList;
