import { InlineSeparator, Separator } from '@skonkwerks/patina';

import Plans from '../card/examples/footer.js';
import { ExampleFrame } from '../docs/exampleframe.js';
import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import SplitPanesBasic from '../splitpanes/examples/basic.js';
import HeroBanner from './herobanner.js';
import YearRail from './yearrail.js';

const LayoutPage = () => (
  <GalleryPage group='/components/layout'>
    <Example
      isOnCanvas
      title='App shell'
      description='An application with a sidebar, or a tab bar in a narrow window'
      hint='Select an item to change the current path.'
      docs='appshell'
    >
      <ExampleFrame
        slug='appshell'
        file='phone'
        title='App shell'
        height={420}
      />
    </Example>
    <Example
      isOnCanvas
      title='Page'
      description='A page with its breadcrumbs, title, count and actions'
      docs='page'
    >
      <ExampleFrame slug='page' file='basic' title='Page' height={300} />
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
      title='Split panes'
      description='Two areas with a divider that resizes them'
      hint='Drag the divider, or focus it and press the arrow keys.'
      docs='splitpanes'
    >
      <SplitPanesBasic />
    </Example>
    <Example
      title='Scroll area'
      description='A rail of years beside a timeline'
      hint='Move the pointer over the years, or scroll them: a thin scrollbar shows, and hides again.'
      docs='scrollarea'
    >
      <YearRail />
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
      isOnCanvas
      title='Card'
      description='Two plans, with their buttons aligned'
      docs='card'
    >
      <Plans />
    </Example>
  </GalleryPage>
);
LayoutPage.displayName = 'LayoutPage';

export default LayoutPage;
