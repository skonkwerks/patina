import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/imageoverlay';

import { imageOverlayDoc } from '../../../lib/docs/imageoverlay.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ImageOverlayPage = () => (
  <ComponentPage doc={imageOverlayDoc} source={source} examples={examples} />
);
ImageOverlayPage.displayName = 'ImageOverlayPage';

export default ImageOverlayPage;
