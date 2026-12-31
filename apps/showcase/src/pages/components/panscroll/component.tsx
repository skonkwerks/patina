import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/panscroll';

import { panScrollDoc } from '../../../lib/docs/panscroll.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PanScrollPage = () => (
  <ComponentPage doc={panScrollDoc} source={source} examples={examples} />
);
PanScrollPage.displayName = 'PanScrollPage';

export default PanScrollPage;
