import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/page';

import { pageDoc } from '../../../lib/docs/page.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PagePage = () => (
  <ComponentPage doc={pageDoc} source={source} examples={examples} />
);
PagePage.displayName = 'PagePage';

export default PagePage;
