import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/dropzone';

import { dropZoneDoc } from '../../../lib/docs/dropzone.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DropZonePage = () => (
  <ComponentPage doc={dropZoneDoc} source={source} examples={examples} />
);
DropZonePage.displayName = 'DropZonePage';

export default DropZonePage;
