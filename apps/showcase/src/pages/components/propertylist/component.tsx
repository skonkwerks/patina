import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/propertylist';

import { propertyListDoc } from '../../../lib/docs/propertylist.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PropertyListPage = () => (
  <ComponentPage doc={propertyListDoc} source={source} examples={examples} />
);
PropertyListPage.displayName = 'PropertyListPage';

export default PropertyListPage;
