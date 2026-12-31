import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/stat';

import { statDoc } from '../../../lib/docs/stat.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const StatPage = () => (
  <ComponentPage doc={statDoc} source={source} examples={examples} />
);
StatPage.displayName = 'StatPage';

export default StatPage;
