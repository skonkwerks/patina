import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/mediaviewer';

import { mediaViewerDoc } from '../../../lib/docs/mediaviewer.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MediaViewerPage = () => (
  <ComponentPage doc={mediaViewerDoc} source={source} examples={examples} />
);
MediaViewerPage.displayName = 'MediaViewerPage';

export default MediaViewerPage;
