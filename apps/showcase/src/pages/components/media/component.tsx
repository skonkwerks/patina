import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import BeforeAfter from '../imagecomparison/examples/basic.js';
import ChooseFolder from './choosefolder.js';
import ComparePicks from './comparepicks.js';
import CoverDrop from './coverdrop.js';
import FileList from './filelist.js';
import FilesDropZone from './filesdropzone.js';
import HarborMask from './harbormask.js';
import InlineViewer from './inlineviewer.js';
import PictureCarousel from './picturecarousel.js';
import SideBySide from './sidebyside.js';
import SidewaysStrip from './sidewaysstrip.js';
import StripWithViewer from './stripwithviewer.js';

const MediaPage = () => (
  <GalleryPage group='/components/media'>
    <Example
      title='Media viewer'
      description='Landscapes with their captions and details'
      hint='Turn it with Previous and Next, the arrow keys, a drag, or the dots.'
      docs='mediaviewer'
    >
      <InlineViewer />
    </Example>
    <Example
      title='Media strip'
      description='Tiles that wrap, with marks of their kind'
      hint='Double-click a tile, or press Enter on it, to see it in a dialog.'
      docs='mediastrip'
    >
      <StripWithViewer />
    </Example>
    <Example
      title='A strip that scrolls sideways'
      description='One row of compact tiles'
      hint='Drag the row with the mouse, as touch and a trackpad scroll it; click a tile to select it.'
      docs='panscroll'
    >
      <SidewaysStrip />
    </Example>
    <Example
      title='Carousel'
      description='Slides one at a time, with dots'
      hint='Turn it with Previous and Next, the arrow keys, or a drag.'
      docs='carousel'
    >
      <PictureCarousel />
    </Example>
    <Example
      title='Pictures side by side'
      description='Two pictures that pan and zoom as one, under one set of controls'
      hint='Zoom in and drag either. To line one up with the other, hold Shift as you drag it, or turn on its Move on its own; Fit puts both back in line.'
      docs='zoomablepicture'
    >
      <SideBySide />
    </Example>
    <Example
      title='Image comparison'
      description='Two versions of a picture, before and after an edit'
      hint='Drag the divider, or focus it and press the arrow keys.'
      docs='imagecomparison'
    >
      <BeforeAfter />
    </Example>
    <Example
      title='Mask painter'
      description='An area of a picture, painted with a brush'
      hint='Paint over the picture, then erase, undo or clear. With the keyboard, hold Shift and press the arrow keys.'
      docs='maskpainter'
    >
      <HarborMask />
    </Example>
    <Example
      title='Selection tray'
      description='Pictures picked to compare, in a tray under the page'
      hint='Pick up to four with the plus, then fold the tray, go to another page and back, compare them, or close it.'
      docs='selectiontray'
    >
      <ComparePicks />
    </Example>
    <Example
      title='Dropping files'
      description='A drop zone, a cover card, and a list that takes files'
      hint='Drop files from your computer on any of them, or choose them with a button.'
      docs='dropzone'
    >
      <FilesDropZone />
      <CoverDrop />
      <FileList />
    </Example>
    <Example
      title='Choosing a folder'
      description='A file trigger that chooses a folder'
      hint='Choose a folder to see the files it holds.'
      docs='filetrigger'
    >
      <ChooseFolder />
    </Example>
  </GalleryPage>
);
MediaPage.displayName = 'MediaPage';

export default MediaPage;
