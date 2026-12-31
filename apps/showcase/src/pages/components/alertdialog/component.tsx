import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/alertdialog';

import { alertDialogDoc } from '../../../lib/docs/alertdialog.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AlertDialogPage = () => (
  <ComponentPage doc={alertDialogDoc} source={source} examples={examples} />
);
AlertDialogPage.displayName = 'AlertDialogPage';

export default AlertDialogPage;
