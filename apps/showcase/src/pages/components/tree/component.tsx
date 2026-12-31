import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/tree';

import { treeDoc } from '../../../lib/docs/tree.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TreePage = () => (
  <ComponentPage doc={treeDoc} source={source} examples={examples} />
);
TreePage.displayName = 'TreePage';

export default TreePage;
