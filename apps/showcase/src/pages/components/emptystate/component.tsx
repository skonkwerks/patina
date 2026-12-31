import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/emptystate';

import { emptyStateDoc } from '../../../lib/docs/emptystate.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const EmptyStatePage = () => (
  <ComponentPage doc={emptyStateDoc} source={source} examples={examples} />
);
EmptyStatePage.displayName = 'EmptyStatePage';

export default EmptyStatePage;
