import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/combobox';

import { comboBoxDoc } from '../../../lib/docs/combobox.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ComboBoxPage = () => (
  <ComponentPage doc={comboBoxDoc} source={source} examples={examples} />
);
ComboBoxPage.displayName = 'ComboBoxPage';

export default ComboBoxPage;
