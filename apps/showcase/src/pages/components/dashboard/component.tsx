import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import LeadFigure from './leadfigure.js';
import PartsOfAWhole from './partsofawhole.js';
import Stages from './stages.js';
import StatGrid from './statgrid.js';

const DashboardPage = () => (
  <GalleryPage group='/components/dashboard'>
    <Example
      title='Stages'
      description='Things moving through steps in order, under a sentence on where they stand'
      hint='Turn on the busy day: the empty stages fill in. In a narrow window the stages stack.'
    >
      <Stages />
    </Example>
    <Example
      title='Lead figure'
      description='The number that matters most, with the rest beside it'
    >
      <LeadFigure />
    </Example>
    <Example
      title='Parts of a whole'
      description='A bar of the parts and a legend naming each, a zero included'
    >
      <PartsOfAWhole />
    </Example>
    <Example
      title='Stat grid'
      description='Independent figures of equal weight, each at its full size'
      hint='Narrow the window: a stat that no longer fits goes on to the next line, and every figure keeps its size.'
    >
      <StatGrid />
    </Example>
  </GalleryPage>
);
DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
