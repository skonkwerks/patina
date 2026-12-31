import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/popover';

import { popoverDoc } from '../../../lib/docs/popover.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PopoverPage = () => (
  <ComponentPage doc={popoverDoc} source={source} examples={examples} />
);
PopoverPage.displayName = 'PopoverPage';

export default PopoverPage;
