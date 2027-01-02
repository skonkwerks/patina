import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/imagecomparison';

import { imageComparisonDoc } from '../../../lib/docs/imagecomparison.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ImageComparisonPage = () => (
  <ComponentPage doc={imageComparisonDoc} source={source} examples={examples} />
);
ImageComparisonPage.displayName = 'ImageComparisonPage';

export default ImageComparisonPage;
