import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/arearangechart';

import { areaRangeChartDoc } from '../../../lib/docs/arearangechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AreaRangeChartPage = () => (
  <ComponentPage doc={areaRangeChartDoc} source={source} examples={examples} />
);
AreaRangeChartPage.displayName = 'AreaRangeChartPage';

export default AreaRangeChartPage;
