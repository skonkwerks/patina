import {
  IconAlertTriangle,
  IconCamera,
  IconInfoCircle,
  IconUsers,
} from '@tabler/icons-react';

import { Tab, TabList, TabPanel, Tabs } from '@skonkwerks/patina';

/** Tabs of an icon each, as in a narrow column, whose names are their tooltips; one has a sign at its end. */
const IconTabs = () => (
  <Tabs className='w-full max-w-xs'>
    <TabList aria-label='Photo' size='sm'>
      <Tab id='about' tooltip='About'>
        <IconInfoCircle aria-hidden className='size-4' />
      </Tab>
      <Tab
        id='people'
        tooltip='People'
        end={{
          content: <IconAlertTriangle className='text-warning size-4' />,
          label: '2 faces without a name',
        }}
      >
        <IconUsers aria-hidden className='size-4' />
      </Tab>
      <Tab id='camera' tooltip='Camera'>
        <IconCamera aria-hidden className='size-4' />
      </Tab>
    </TabList>
    <TabPanel id='about'>
      <p className='text-sm'>The harbor at dawn, October 1, 2026.</p>
    </TabPanel>
    <TabPanel id='people'>
      <p className='text-sm'>Two faces have no name yet.</p>
    </TabPanel>
    <TabPanel id='camera'>
      <p className='text-sm'>35 mm, f/2.8, 1/250 s.</p>
    </TabPanel>
  </Tabs>
);
IconTabs.displayName = 'IconTabs';

export default IconTabs;
