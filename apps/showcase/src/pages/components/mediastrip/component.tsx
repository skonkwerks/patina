import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/mediastrip';

import { mediaStripDoc } from '../../../lib/docs/mediastrip.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MediaStripPage = () => (
  <ComponentPage doc={mediaStripDoc} source={source} examples={examples} />
);
MediaStripPage.displayName = 'MediaStripPage';

export default MediaStripPage;
