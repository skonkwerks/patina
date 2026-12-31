import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/scatterchart';

import { scatterChartDoc } from '../../../lib/docs/scatterchart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ScatterChartPage = () => (
  <ComponentPage doc={scatterChartDoc} source={source} examples={examples} />
);
ScatterChartPage.displayName = 'ScatterChartPage';

export default ScatterChartPage;
