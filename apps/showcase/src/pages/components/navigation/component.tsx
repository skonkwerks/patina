import {
  Breadcrumb,
  BreadcrumbLink,
  Breadcrumbs,
  Disclosure,
  DisclosureGroup,
  DisclosureHeader,
  DisclosurePanel,
  InlineSeparator,
  Separator,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ActivityHeader from './activityheader.js';
import GalleryNavigation from './gallerynavigation.js';
import HeroBanner from './herobanner.js';
import IconTabs from './icontabs.js';
import Palette from './palette.js';
import YearRail from './yearrail.js';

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
      title='Separators'
      description='Lines between parts, and marks between items on one line'
      docs='separator'
    >
      <div className='flex w-full max-w-md flex-col gap-3 text-sm'>
        <p>The project&apos;s files, shared with the team.</p>
        <Separator />
        <p>Its settings, which only its owners change.</p>
        <div className='flex h-6 items-center gap-3'>
          <span>Files</span>
          <Separator orientation='vertical' />
          <span>Members</span>
          <Separator orientation='vertical' />
          <span>Settings</span>
        </div>
        <p>
          harbor.jpg
          <InlineSeparator className='mx-2' />
          October 1, 2026
        </p>
        <p>
          harbor.jpg
          <InlineSeparator mark='dot' className='mx-2' />
          October 1, 2026
          <InlineSeparator mark='dot' className='mx-2' />
          4.2 MB
        </p>
        <p>
          Projects
          <InlineSeparator mark='slash' className='mx-2' />
          Harbor
          <InlineSeparator mark='dash' className='mx-2' />
          Archive
        </p>
      </div>
    </Example>
    <Example
      title='Command palette'
      description='Commands to search and run'
      hint='Press Commands, type a few letters, and press Enter to run the command.'
      docs='commandpalette'
    >
      <Palette />
    </Example>
    <Example
      isOnCanvas
      title='Hero'
      description="The section that opens a product's page"
      hint='Switch the color theme or the mode at the foot of the sidebar: the artwork beside the copy takes its colors. In a narrow window it steps aside.'
      docs='hero'
    >
      <HeroBanner />
    </Example>
    <Example
      title='Scroll area'
      description='A rail of years beside a timeline'
      hint='Move the pointer over the years, or scroll them: a thin scrollbar shows, and hides again.'
      docs='scrollarea'
    >
      <YearRail />
    </Example>
  </GalleryPage>
);
NavigationPage.displayName = 'NavigationPage';

export default NavigationPage;
