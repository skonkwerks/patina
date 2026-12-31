import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/toastregion';

import { toastRegionDoc } from '../../../lib/docs/toastregion.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ToastRegionPage = () => (
  <ComponentPage doc={toastRegionDoc} source={source} examples={examples} />
);
ToastRegionPage.displayName = 'ToastRegionPage';

export default ToastRegionPage;
