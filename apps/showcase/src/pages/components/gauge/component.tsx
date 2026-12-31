import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/gauge';

import { gaugeDoc } from '../../../lib/docs/gauge.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const GaugePage = () => (
  <ComponentPage doc={gaugeDoc} source={source} examples={examples} />
);
GaugePage.displayName = 'GaugePage';

export default GaugePage;
