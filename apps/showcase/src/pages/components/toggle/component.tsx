import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/toggle';

import { toggleDoc } from '../../../lib/docs/toggle.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TogglePage = () => (
  <ComponentPage doc={toggleDoc} source={source} examples={examples} />
);
TogglePage.displayName = 'TogglePage';

export default TogglePage;
