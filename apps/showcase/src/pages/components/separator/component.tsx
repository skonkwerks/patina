import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/separator';

import { separatorDoc } from '../../../lib/docs/separator.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SeparatorPage = () => (
  <ComponentPage doc={separatorDoc} source={source} examples={examples} />
);
SeparatorPage.displayName = 'SeparatorPage';

export default SeparatorPage;
