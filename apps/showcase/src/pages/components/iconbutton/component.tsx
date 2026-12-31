import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/iconbutton';

import { iconButtonDoc } from '../../../lib/docs/iconbutton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const IconButtonPage = () => (
  <ComponentPage doc={iconButtonDoc} source={source} examples={examples} />
);
IconButtonPage.displayName = 'IconButtonPage';

export default IconButtonPage;
