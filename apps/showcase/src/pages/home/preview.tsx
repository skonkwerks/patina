import { Header } from '@skonkwerks/patina';

import PreviewActions from './previewactions.js';
import PreviewColors from './previewcolors.js';
import PreviewDates from './previewdates.js';
import PreviewField from './previewfield.js';
import PreviewList from './previewlist.js';
import PreviewStatus from './previewstatus.js';

/** A wall of live components, each panel linking to its gallery page. */
const C = () => (
  <section className='flex flex-col gap-4'>
    <Header
      variant='section'
      title='See it working'
      description='Live components, in the theme you chose'
    />
    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
      <PreviewActions />
      <PreviewField />
      <PreviewStatus />
      <PreviewList />
      <PreviewDates />
      <PreviewColors />
    </div>
  </section>
);
C.displayName = 'Preview';

export default C;
