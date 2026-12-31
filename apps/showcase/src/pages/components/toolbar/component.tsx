import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/toolbar';

import { toolbarDoc } from '../../../lib/docs/toolbar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ToolbarPage = () => (
  <ComponentPage doc={toolbarDoc} source={source} examples={examples} />
);
ToolbarPage.displayName = 'ToolbarPage';

export default ToolbarPage;
