import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/switch';

import { switchDoc } from '../../../lib/docs/switch.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SwitchPage = () => (
  <ComponentPage doc={switchDoc} source={source} examples={examples} />
);
SwitchPage.displayName = 'SwitchPage';

export default SwitchPage;
