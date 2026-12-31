import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/inlineseparator';

import { inlineSeparatorDoc } from '../../../lib/docs/inlineseparator.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const InlineSeparatorPage = () => (
  <ComponentPage doc={inlineSeparatorDoc} source={source} examples={examples} />
);
InlineSeparatorPage.displayName = 'InlineSeparatorPage';

export default InlineSeparatorPage;
