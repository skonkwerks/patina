import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/propertyfilter';

import { propertyFilterDoc } from '../../../lib/docs/propertyfilter.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PropertyFilterPage = () => (
  <ComponentPage doc={propertyFilterDoc} source={source} examples={examples} />
);
PropertyFilterPage.displayName = 'PropertyFilterPage';

export default PropertyFilterPage;
