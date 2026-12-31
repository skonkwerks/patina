import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/collectionpreferences';

import { collectionPreferencesDoc } from '../../../lib/docs/collectionpreferences.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CollectionPreferencesPage = () => (
  <ComponentPage
    doc={collectionPreferencesDoc}
    source={source}
    examples={examples}
  />
);
CollectionPreferencesPage.displayName = 'CollectionPreferencesPage';

export default CollectionPreferencesPage;
