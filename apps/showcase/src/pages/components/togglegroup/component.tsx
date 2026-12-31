import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/togglegroup';

import { toggleGroupDoc } from '../../../lib/docs/togglegroup.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ToggleGroupPage = () => (
  <ComponentPage doc={toggleGroupDoc} source={source} examples={examples} />
);
ToggleGroupPage.displayName = 'ToggleGroupPage';

export default ToggleGroupPage;
