import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/disclosure';

import { disclosureDoc } from '../../../lib/docs/disclosure.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DisclosurePage = () => (
  <ComponentPage doc={disclosureDoc} source={source} examples={examples} />
);
DisclosurePage.displayName = 'DisclosurePage';

export default DisclosurePage;
