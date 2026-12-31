import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/searchfield';

import { searchFieldDoc } from '../../../lib/docs/searchfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SearchFieldPage = () => (
  <ComponentPage doc={searchFieldDoc} source={source} examples={examples} />
);
SearchFieldPage.displayName = 'SearchFieldPage';

export default SearchFieldPage;
