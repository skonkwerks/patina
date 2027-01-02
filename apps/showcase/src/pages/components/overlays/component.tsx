import { IconDownload } from '@tabler/icons-react';

import {
  Button,
  Dialog,
  DialogTrigger,
  IconButton,
  Link,
  Popover,
  Tooltip,
  TooltipTrigger,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import OrderOwner from '../previewtrigger/examples/basic.js';
import DeleteProject from './deleteproject.js';
import ImportDialog from './importdialog.js';
import PropertiesDrawer from './propertiesdrawer.js';
import RenameDialog from './renamedialog.js';
import ReplaceKey from './replacekey.js';

const OverlaysPage = () => (
  <GalleryPage group='/components/overlays'>
    <Example
      title='Dialogs'
      description='A centered dialog and the modal drawer'
      hint='Rename opens a short task in the middle of the window; Edit properties opens a set of fields at its right edge.'
      docs='dialog'
    >
      <RenameDialog />
      <PropertiesDrawer />
    </Example>
    <Example
      title='Confirmations'
      description='Questions before a write that cannot be taken back'
      hint='Press Delete, then Yes: the dialog holds while the write runs, then closes, and a toast says it is done.'
      docs='alertdialog'
    >
      <DeleteProject />
      <ReplaceKey />
    </Example>
    <Example
      title='A dialog of steps'
      description='An import in three steps'
      hint='Move with Next and Back, or press a step under the title.'
      docs='stepper'
    >
      <ImportDialog />
    </Example>
    <Example
      title='Popovers and tooltips'
      description='A popover, and tooltips on a link and on buttons'
      hint='Press Storage to open the popover; hover or focus the others to see their tooltips.'
      docs='popover'
    >
      <DialogTrigger>
        <Button>Storage</Button>
        <Popover placement='bottom start'>
          <Dialog title='Storage' closeLabel='Close' className='max-w-72'>
            <p className='text-overlay-foreground-muted text-sm'>
              12.4 GB of 50 GB used. Older versions are removed after 30 days.
            </p>
          </Dialog>
        </Popover>
      </DialogTrigger>
      <TooltipTrigger>
        <Link href='/components'>All components</Link>
        <Tooltip>Opens the list of every group</Tooltip>
      </TooltipTrigger>
      <Button tooltip='Copies a link anyone in the workspace can open'>
        Copy link
      </Button>
      <IconButton aria-label='Download' hasTooltip>
        <IconDownload aria-hidden className='size-4' />
      </IconButton>
    </Example>
    <Example
      title='Link preview'
      description='A name that shows who the person is on hover'
      docs='previewtrigger'
    >
      <OrderOwner />
    </Example>
  </GalleryPage>
);
OverlaysPage.displayName = 'OverlaysPage';

export default OverlaysPage;
