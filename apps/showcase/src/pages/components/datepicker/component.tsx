import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/datepicker';

import { datePickerDoc } from '../../../lib/docs/datepicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DatePickerPage = () => (
  <ComponentPage doc={datePickerDoc} source={source} examples={examples} />
);
DatePickerPage.displayName = 'DatePickerPage';

export default DatePickerPage;
