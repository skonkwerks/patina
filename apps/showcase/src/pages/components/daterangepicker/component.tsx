import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/daterangepicker';

import { dateRangePickerDoc } from '../../../lib/docs/daterangepicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DateRangePickerPage = () => (
  <ComponentPage doc={dateRangePickerDoc} source={source} examples={examples} />
);
DateRangePickerPage.displayName = 'DateRangePickerPage';

export default DateRangePickerPage;
