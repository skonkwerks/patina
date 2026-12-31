import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/tabs';

import { tabsDoc } from '../../../lib/docs/tabs.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TabsPage = () => (
  <ComponentPage doc={tabsDoc} source={source} examples={examples} />
);
TabsPage.displayName = 'TabsPage';

export default TabsPage;
