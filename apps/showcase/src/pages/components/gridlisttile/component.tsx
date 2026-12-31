import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/gridlisttile';

import { gridListTileDoc } from '../../../lib/docs/gridlisttile.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const GridListTilePage = () => (
  <ComponentPage doc={gridListTileDoc} source={source} examples={examples} />
);
GridListTilePage.displayName = 'GridListTilePage';

export default GridListTilePage;
