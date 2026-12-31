import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/sidebar';

import { sidebarDoc } from '../../../lib/docs/sidebar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SidebarPage = () => (
  <ComponentPage doc={sidebarDoc} source={source} examples={examples} />
);
SidebarPage.displayName = 'SidebarPage';

export default SidebarPage;
