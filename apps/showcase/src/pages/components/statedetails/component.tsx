import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/statedetails';

import { stateDetailsDoc } from '../../../lib/docs/statedetails.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const StateDetailsPage = () => (
  <ComponentPage doc={stateDetailsDoc} source={source} examples={examples} />
);
StateDetailsPage.displayName = 'StateDetailsPage';

export default StateDetailsPage;
