import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/rangecalendar';

import { rangeCalendarDoc } from '../../../lib/docs/rangecalendar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const RangeCalendarPage = () => (
  <ComponentPage doc={rangeCalendarDoc} source={source} examples={examples} />
);
RangeCalendarPage.displayName = 'RangeCalendarPage';

export default RangeCalendarPage;
