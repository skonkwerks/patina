import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/skeleton';

import { skeletonDoc } from '../../../lib/docs/skeleton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SkeletonPage = () => (
  <ComponentPage doc={skeletonDoc} source={source} examples={examples} />
);
SkeletonPage.displayName = 'SkeletonPage';

export default SkeletonPage;
