import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/linechart';

import { lineChartDoc } from '../../../lib/docs/linechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const LineChartPage = () => (
  <ComponentPage doc={lineChartDoc} source={source} examples={examples} />
);
LineChartPage.displayName = 'LineChartPage';

export default LineChartPage;
