import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/timerangepicker';

import { timeRangePickerDoc } from '../../../lib/docs/timerangepicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TimeRangePickerPage = () => (
  <ComponentPage doc={timeRangePickerDoc} source={source} examples={examples} />
);
TimeRangePickerPage.displayName = 'TimeRangePickerPage';

export default TimeRangePickerPage;
