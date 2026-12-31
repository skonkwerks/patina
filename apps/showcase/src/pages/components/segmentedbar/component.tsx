import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/segmentedbar';

import { segmentedBarDoc } from '../../../lib/docs/segmentedbar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SegmentedBarPage = () => (
  <ComponentPage doc={segmentedBarDoc} source={source} examples={examples} />
);
SegmentedBarPage.displayName = 'SegmentedBarPage';

export default SegmentedBarPage;
