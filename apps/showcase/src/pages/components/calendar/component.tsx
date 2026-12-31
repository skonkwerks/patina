import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/calendar';

import { calendarDoc } from '../../../lib/docs/calendar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CalendarPage = () => (
  <ComponentPage doc={calendarDoc} source={source} examples={examples} />
);
CalendarPage.displayName = 'CalendarPage';

export default CalendarPage;
