import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/lanechart';

import { laneChartDoc } from '../../../lib/docs/lanechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const LaneChartPage = () => (
  <ComponentPage doc={laneChartDoc} source={source} examples={examples} />
);
LaneChartPage.displayName = 'LaneChartPage';

export default LaneChartPage;
