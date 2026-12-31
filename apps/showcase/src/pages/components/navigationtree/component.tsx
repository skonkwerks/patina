import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/navigationtree';

import { navigationTreeDoc } from '../../../lib/docs/navigationtree.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const NavigationTreePage = () => (
  <ComponentPage doc={navigationTreeDoc} source={source} examples={examples} />
);
NavigationTreePage.displayName = 'NavigationTreePage';

export default NavigationTreePage;
