import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/linkbutton';

import { linkButtonDoc } from '../../../lib/docs/linkbutton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const LinkButtonPage = () => (
  <ComponentPage doc={linkButtonDoc} source={source} examples={examples} />
);
LinkButtonPage.displayName = 'LinkButtonPage';

export default LinkButtonPage;
