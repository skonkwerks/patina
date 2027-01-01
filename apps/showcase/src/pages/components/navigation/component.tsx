import {
  Breadcrumb,
  BreadcrumbLink,
  Breadcrumbs,
  Disclosure,
  DisclosureGroup,
  DisclosureHeader,
  DisclosurePanel,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ActivityHeader from './activityheader.js';
import GalleryNavigation from './gallerynavigation.js';
import IconTabs from './icontabs.js';
import Palette from './palette.js';

const NavigationPage = () => (
  <GalleryPage group='/components/navigation'>
    <Example
      isOnCanvas
      title='Breadcrumbs'
      description="A trail from Home to a project's page"
      hint='Each ancestor is a link, and the page itself comes last.'
      docs='breadcrumbs'
    >
      <Breadcrumbs aria-label='Example trail'>
        <Breadcrumb>
          <BreadcrumbLink href='/'>Home</BreadcrumbLink>
        </Breadcrumb>
        <Breadcrumb>
          <BreadcrumbLink href='/tracker'>Sample app</BreadcrumbLink>
        </Breadcrumb>
        <Breadcrumb>
          <BreadcrumbLink>Apollo launch</BreadcrumbLink>
        </Breadcrumb>
      </Breadcrumbs>
    </Example>
    <Example
      isOnCanvas
      title='Tabs'
      description='Three views of a project'
      hint='Use the arrow keys to move between the tabs, and rest on an icon for its name.'
      docs='tabs'
    >
      <Tabs className='w-full'>
        <TabList aria-label='Project'>
          <Tab id='overview'>Overview</Tab>
          <Tab id='files'>Files</Tab>
          <Tab id='settings'>Settings</Tab>
        </TabList>
        <TabPanel id='overview'>
          <p className='text-sm'>
            A summary of the project: its owner, its status and recent activity.
          </p>
        </TabPanel>
        <TabPanel id='files'>
          <p className='text-sm'>Every file in the project.</p>
        </TabPanel>
        <TabPanel id='settings'>
          <p className='text-sm'>
            Who can see the project and what they can change.
          </p>
        </TabPanel>
      </Tabs>
      <IconTabs />
    </Example>
    <Example
      isOnCanvas
      title='Disclosures'
      description='Sections that open and close, alone or in a group'
      hint='In the group, opening a section closes the one that was open.'
      docs='disclosure'
    >
      <div className='flex w-full max-w-md flex-col gap-6'>
        <Disclosure>
          <DisclosureHeader level={3}>Advanced settings</DisclosureHeader>
          <DisclosurePanel>
            <p className='text-sm'>
              Settings most projects never need: retries, timeouts and logging.
            </p>
          </DisclosurePanel>
        </Disclosure>
        <DisclosureGroup defaultExpandedKeys={['general']}>
          <Disclosure id='general'>
            <DisclosureHeader level={3}>General</DisclosureHeader>
            <DisclosurePanel>
              <p className='text-sm'>
                The project&apos;s name, its description and who owns it.
              </p>
            </DisclosurePanel>
          </Disclosure>
          <Disclosure id='members'>
            <DisclosureHeader level={3}>Members</DisclosureHeader>
            <DisclosurePanel>
              <p className='text-sm'>
                Who can see the project and what each person can change.
              </p>
            </DisclosurePanel>
          </Disclosure>
          <Disclosure id='retention'>
            <DisclosureHeader level={3}>Retention</DisclosureHeader>
            <DisclosurePanel>
              <p className='text-sm'>
                How long files are kept after they are deleted.
              </p>
            </DisclosurePanel>
          </Disclosure>
        </DisclosureGroup>
      </div>
    </Example>
    <Example
      isOnCanvas
      title='Section header'
      description="A section's header with every part"
      hint="Press the info control to open the section's help in the side panel."
      docs='header'
    >
      <ActivityHeader />
    </Example>
    <Example
      title='Navigation tree'
      description="A few of the site's pages, the current one marked"
      hint='Tab reaches the tree once, and the arrow keys move between its links.'
      docs='navigationtree'
    >
      <GalleryNavigation />
    </Example>
    <Example
      title='Command palette'
      description='Commands to search and run'
      hint='Press Commands, type a few letters, and press Enter to run the command.'
      docs='commandpalette'
    >
      <Palette />
    </Example>
  </GalleryPage>
);
NavigationPage.displayName = 'NavigationPage';

export default NavigationPage;
