import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/onetimecodefield';

import { oneTimeCodeFieldDoc } from '../../../lib/docs/onetimecodefield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const OneTimeCodeFieldPage = () => (
  <ComponentPage
    doc={oneTimeCodeFieldDoc}
    source={source}
    examples={examples}
  />
);
OneTimeCodeFieldPage.displayName = 'OneTimeCodeFieldPage';

export default OneTimeCodeFieldPage;
