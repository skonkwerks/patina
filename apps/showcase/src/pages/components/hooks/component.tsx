import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import CustomerList from '../sidepanel/examples/edit.js';
import PhotoCarousel from '../usecarouselstate/examples/basic.js';
import SearchedOrders from '../usecollection/examples/filtering.js';
import ReorderableSteps from '../usedraganddrop/examples/basic.js';
import AttachmentList from '../usefiledrop/examples/basic.js';

const HooksPage = () => (
  <GalleryPage group='/components/hooks'>
    <Example
      title='Table data'
      description='Orders searched and sorted in the browser'
      docs='usecollection'
    >
      <SearchedOrders />
    </Example>
    <Example
      title='Side panel'
      description='A customer edited beside the page'
      docs='sidepanel'
    >
      <CustomerList />
    </Example>
    <Example
      title='Carousel state'
      description='Buttons that read and change the current slide'
      docs='usecarouselstate'
    >
      <PhotoCarousel />
    </Example>
    <Example
      title='Dropped files'
      description='Attachments added by dropping files on their list'
      docs='usefiledrop'
    >
      <AttachmentList />
    </Example>
    <Example
      title='Reordering'
      description='Steps reordered by dragging'
      docs='usedraganddrop'
    >
      <ReorderableSteps />
    </Example>
  </GalleryPage>
);
HooksPage.displayName = 'HooksPage';

export default HooksPage;
