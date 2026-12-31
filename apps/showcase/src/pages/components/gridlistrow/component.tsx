import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/gridlistrow';

import { gridListRowDoc } from '../../../lib/docs/gridlistrow.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const GridListRowPage = () => (
  <ComponentPage doc={gridListRowDoc} source={source} examples={examples} />
);
GridListRowPage.displayName = 'GridListRowPage';

export default GridListRowPage;
