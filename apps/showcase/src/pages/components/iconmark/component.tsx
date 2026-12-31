import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/iconmark';

import { iconMarkDoc } from '../../../lib/docs/iconmark.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const IconMarkPage = () => (
  <ComponentPage doc={iconMarkDoc} source={source} examples={examples} />
);
IconMarkPage.displayName = 'IconMarkPage';

export default IconMarkPage;
