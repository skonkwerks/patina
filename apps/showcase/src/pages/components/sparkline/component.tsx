import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/sparkline';

import { sparklineDoc } from '../../../lib/docs/sparkline.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SparklinePage = () => (
  <ComponentPage doc={sparklineDoc} source={source} examples={examples} />
);
SparklinePage.displayName = 'SparklinePage';

export default SparklinePage;
