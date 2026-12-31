import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/actionmenu';

import { actionMenuDoc } from '../../../lib/docs/actionmenu.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ActionMenuPage = () => (
  <ComponentPage doc={actionMenuDoc} source={source} examples={examples} />
);
ActionMenuPage.displayName = 'ActionMenuPage';

export default ActionMenuPage;
