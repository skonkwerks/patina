import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/usecollection';

import { useCollectionDoc } from '../../../lib/docs/usecollection.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const UseCollectionPage = () => (
  <ComponentPage doc={useCollectionDoc} source={source} examples={examples} />
);
UseCollectionPage.displayName = 'UseCollectionPage';

export default UseCollectionPage;
