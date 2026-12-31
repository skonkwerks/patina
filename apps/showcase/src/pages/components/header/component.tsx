import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/header';

import { headerDoc } from '../../../lib/docs/header.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const HeaderPage = () => (
  <ComponentPage doc={headerDoc} source={source} examples={examples} />
);
HeaderPage.displayName = 'HeaderPage';

export default HeaderPage;
