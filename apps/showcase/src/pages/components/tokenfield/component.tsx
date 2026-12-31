import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/tokenfield';

import { tokenFieldDoc } from '../../../lib/docs/tokenfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TokenFieldPage = () => (
  <ComponentPage doc={tokenFieldDoc} source={source} examples={examples} />
);
TokenFieldPage.displayName = 'TokenFieldPage';

export default TokenFieldPage;
