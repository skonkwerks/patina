import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/usesidebar';

import { useSidebarDoc } from '../../../lib/docs/usesidebar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const UseSidebarPage = () => (
  <ComponentPage doc={useSidebarDoc} source={source} examples={examples} />
);
UseSidebarPage.displayName = 'UseSidebarPage';

export default UseSidebarPage;
