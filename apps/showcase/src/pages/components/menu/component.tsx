import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/menu';

import { menuDoc } from '../../../lib/docs/menu.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MenuPage = () => (
  <ComponentPage doc={menuDoc} source={source} examples={examples} />
);
MenuPage.displayName = 'MenuPage';

export default MenuPage;
