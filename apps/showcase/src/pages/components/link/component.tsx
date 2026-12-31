import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/link';

import { linkDoc } from '../../../lib/docs/link.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const LinkPage = () => (
  <ComponentPage doc={linkDoc} source={source} examples={examples} />
);
LinkPage.displayName = 'LinkPage';

export default LinkPage;
