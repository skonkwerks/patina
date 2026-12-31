import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/alert';

import { alertDoc } from '../../../lib/docs/alert.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AlertPage = () => (
  <ComponentPage doc={alertDoc} source={source} examples={examples} />
);
AlertPage.displayName = 'AlertPage';

export default AlertPage;
