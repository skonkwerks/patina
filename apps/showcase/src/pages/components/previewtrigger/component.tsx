import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/previewtrigger';

import { previewTriggerDoc } from '../../../lib/docs/previewtrigger.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PreviewTriggerPage = () => (
  <ComponentPage doc={previewTriggerDoc} source={source} examples={examples} />
);
PreviewTriggerPage.displayName = 'PreviewTriggerPage';

export default PreviewTriggerPage;
