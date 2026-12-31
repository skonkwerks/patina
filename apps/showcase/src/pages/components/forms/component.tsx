import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import AccountExample from './accountexample.js';
import FieldErrors from './fielderrors.js';

const FormsPage = () => (
  <GalleryPage group='/components/forms'>
    <Example
      title='A form'
      description='A new account'
      hint='Fill in Name, Email and API key to save, and check the first box to see a save fail.'
      docs='form'
    >
      <AccountExample />
    </Example>
    <Example
      title='Field errors'
      description='A field with an error, beside one without'
    >
      <FieldErrors />
    </Example>
  </GalleryPage>
);
FormsPage.displayName = 'FormsPage';

export default FormsPage;
