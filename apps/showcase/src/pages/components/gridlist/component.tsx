import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/gridlist';

import { gridListDoc } from '../../../lib/docs/gridlist.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const GridListPage = () => (
  <ComponentPage doc={gridListDoc} source={source} examples={examples} />
);
GridListPage.displayName = 'GridListPage';

export default GridListPage;
