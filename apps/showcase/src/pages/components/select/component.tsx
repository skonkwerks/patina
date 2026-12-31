import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/select';

import { selectDoc } from '../../../lib/docs/select.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SelectPage = () => (
  <ComponentPage doc={selectDoc} source={source} examples={examples} />
);
SelectPage.displayName = 'SelectPage';

export default SelectPage;
