import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/heatmapchart';

import { heatmapChartDoc } from '../../../lib/docs/heatmapchart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const HeatmapChartPage = () => (
  <ComponentPage doc={heatmapChartDoc} source={source} examples={examples} />
);
HeatmapChartPage.displayName = 'HeatmapChartPage';

export default HeatmapChartPage;
