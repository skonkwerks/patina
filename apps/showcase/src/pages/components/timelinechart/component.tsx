import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/timelinechart';

import { timelineChartDoc } from '../../../lib/docs/timelinechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TimelineChartPage = () => (
  <ComponentPage doc={timelineChartDoc} source={source} examples={examples} />
);
TimelineChartPage.displayName = 'TimelineChartPage';

export default TimelineChartPage;
