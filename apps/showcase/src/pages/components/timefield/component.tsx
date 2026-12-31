import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/timefield';

import { timeFieldDoc } from '../../../lib/docs/timefield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TimeFieldPage = () => (
  <ComponentPage doc={timeFieldDoc} source={source} examples={examples} />
);
TimeFieldPage.displayName = 'TimeFieldPage';

export default TimeFieldPage;
