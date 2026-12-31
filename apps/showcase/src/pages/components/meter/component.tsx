import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/meter';

import { meterDoc } from '../../../lib/docs/meter.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MeterPage = () => (
  <ComponentPage doc={meterDoc} source={source} examples={examples} />
);
MeterPage.displayName = 'MeterPage';

export default MeterPage;
