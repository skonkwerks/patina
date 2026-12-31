import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/count';

import { countDoc } from '../../../lib/docs/count.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CountPage = () => (
  <ComponentPage doc={countDoc} source={source} examples={examples} />
);
CountPage.displayName = 'CountPage';

export default CountPage;
