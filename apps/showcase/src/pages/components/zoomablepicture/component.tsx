import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/zoomablepicture';

import { zoomablePictureDoc } from '../../../lib/docs/zoomablepicture.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ZoomablePicturePage = () => (
  <ComponentPage doc={zoomablePictureDoc} source={source} examples={examples} />
);
ZoomablePicturePage.displayName = 'ZoomablePicturePage';

export default ZoomablePicturePage;
