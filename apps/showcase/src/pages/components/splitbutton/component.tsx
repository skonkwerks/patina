import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/splitbutton';

import { splitButtonDoc } from '../../../lib/docs/splitbutton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SplitButtonPage = () => (
  <ComponentPage doc={splitButtonDoc} source={source} examples={examples} />
);
SplitButtonPage.displayName = 'SplitButtonPage';

export default SplitButtonPage;
