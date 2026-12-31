import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/barchart';

import { barChartDoc } from '../../../lib/docs/barchart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const BarChartPage = () => (
  <ComponentPage doc={barChartDoc} source={source} examples={examples} />
);
BarChartPage.displayName = 'BarChartPage';

export default BarChartPage;
