import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/selectiontray';

import { selectionTrayDoc } from '../../../lib/docs/selectiontray.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SelectionTrayPage = () => (
  <ComponentPage doc={selectionTrayDoc} source={source} examples={examples} />
);
SelectionTrayPage.displayName = 'SelectionTrayPage';

export default SelectionTrayPage;
