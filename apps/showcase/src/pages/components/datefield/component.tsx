import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/datefield';

import { dateFieldDoc } from '../../../lib/docs/datefield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DateFieldPage = () => (
  <ComponentPage doc={dateFieldDoc} source={source} examples={examples} />
);
DateFieldPage.displayName = 'DateFieldPage';

export default DateFieldPage;
