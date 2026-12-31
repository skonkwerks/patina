import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/loadstatus';

import { loadStatusDoc } from '../../../lib/docs/loadstatus.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const LoadStatusPage = () => (
  <ComponentPage doc={loadStatusDoc} source={source} examples={examples} />
);
LoadStatusPage.displayName = 'LoadStatusPage';

export default LoadStatusPage;
