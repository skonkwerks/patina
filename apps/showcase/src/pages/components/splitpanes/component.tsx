import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/splitpanes';

import { splitPanesDoc } from '../../../lib/docs/splitpanes.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SplitPanesPage = () => (
  <ComponentPage doc={splitPanesDoc} source={source} examples={examples} />
);
SplitPanesPage.displayName = 'SplitPanesPage';

export default SplitPanesPage;
