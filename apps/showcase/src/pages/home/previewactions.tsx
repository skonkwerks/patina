import { IconStar } from '@tabler/icons-react';

import { Button, IconToggle, Toggle, ToggleGroup } from '@skonkwerks/patina';

import PreviewCard from './previewcard.js';

const icon = 'size-4';

/** Buttons in their tones, a toggle group, and an icon toggle. */
const C = () => (
  <PreviewCard
    title='Actions'
    href='/components/actions'
    linkLabel='Every action'
  >
    <div className='flex flex-wrap gap-2'>
      <Button variant='solid' tone='primary'>
        Save
      </Button>
      <Button>Cancel</Button>
      <Button variant='solid' tone='destructive'>
        Delete
      </Button>
    </div>
    <div className='flex flex-wrap items-center gap-2'>
      <ToggleGroup aria-label='View' defaultSelectedKeys={['grid']}>
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
        <Toggle id='board'>Board</Toggle>
      </ToggleGroup>
      <IconToggle aria-label='Starred' variant='outline' defaultSelected>
        {() => <IconStar aria-hidden className={icon} />}
      </IconToggle>
    </div>
  </PreviewCard>
);
C.displayName = 'PreviewActions';

export default C;
