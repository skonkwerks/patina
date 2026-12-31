import { IconInfoCircle, IconMessage } from '@tabler/icons-react';

import { Tab, TabList, TabPanel, Tabs } from '@skonkwerks/patina';

const DetailTabs = () => (
  <Tabs className='w-64'>
    <TabList aria-label='Details' size='sm'>
      <Tab id='info' tooltip='Information'>
        <IconInfoCircle aria-hidden className='size-4' />
      </Tab>
      <Tab
        id='comments'
        tooltip='Comments'
        end={{ content: '2', label: '2 unread' }}
      >
        <IconMessage aria-hidden className='size-4' />
      </Tab>
    </TabList>
    <TabPanel id='info'>
      <p className='text-sm'>Created on June 15.</p>
    </TabPanel>
    <TabPanel id='comments'>
      <p className='text-sm'>Two comments.</p>
    </TabPanel>
  </Tabs>
);
DetailTabs.displayName = 'DetailTabs';

export default DetailTabs;
