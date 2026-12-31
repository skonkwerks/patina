import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/numberfield';

import { numberFieldDoc } from '../../../lib/docs/numberfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const NumberFieldPage = () => (
  <ComponentPage doc={numberFieldDoc} source={source} examples={examples} />
);
NumberFieldPage.displayName = 'NumberFieldPage';

export default NumberFieldPage;
