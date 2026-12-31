import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/sidepanel';

import { useSidePanelDoc } from '../../../lib/docs/sidepanel.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SidePanelPage = () => (
  <ComponentPage doc={useSidePanelDoc} source={source} examples={examples} />
);
SidePanelPage.displayName = 'SidePanelPage';

export default SidePanelPage;
