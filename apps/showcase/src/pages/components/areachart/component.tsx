import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/areachart';

import { areaChartDoc } from '../../../lib/docs/areachart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AreaChartPage = () => (
  <ComponentPage doc={areaChartDoc} source={source} examples={examples} />
);
AreaChartPage.displayName = 'AreaChartPage';

export default AreaChartPage;
