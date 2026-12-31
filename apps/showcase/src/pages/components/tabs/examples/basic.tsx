import { Tab, TabList, TabPanel, Tabs } from '@skonkwerks/patina';

const CustomerTabs = () => (
  <Tabs className='w-full'>
    <TabList aria-label='Customer'>
      <Tab id='orders'>Orders</Tab>
      <Tab id='invoices'>Invoices</Tab>
    </TabList>
    <TabPanel id='orders'>
      <p className='text-sm'>Twelve orders.</p>
    </TabPanel>
    <TabPanel id='invoices'>
      <p className='text-sm'>Three open invoices.</p>
    </TabPanel>
  </Tabs>
);
CustomerTabs.displayName = 'CustomerTabs';

export default CustomerTabs;
