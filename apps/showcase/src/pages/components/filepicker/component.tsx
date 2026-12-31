import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/filepicker';

import { filePickerDoc } from '../../../lib/docs/filepicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const FilePickerPage = () => (
  <ComponentPage doc={filePickerDoc} source={source} examples={examples} />
);
FilePickerPage.displayName = 'FilePickerPage';

export default FilePickerPage;
