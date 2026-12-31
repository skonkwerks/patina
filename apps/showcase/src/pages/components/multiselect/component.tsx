import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/multiselect';

import { multiSelectDoc } from '../../../lib/docs/multiselect.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MultiSelectPage = () => (
  <ComponentPage doc={multiSelectDoc} source={source} examples={examples} />
);
MultiSelectPage.displayName = 'MultiSelectPage';

export default MultiSelectPage;
