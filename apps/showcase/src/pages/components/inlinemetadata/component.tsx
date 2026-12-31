import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/inlinemetadata';

import { inlineMetadataDoc } from '../../../lib/docs/inlinemetadata.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const InlineMetadataPage = () => (
  <ComponentPage doc={inlineMetadataDoc} source={source} examples={examples} />
);
InlineMetadataPage.displayName = 'InlineMetadataPage';

export default InlineMetadataPage;
