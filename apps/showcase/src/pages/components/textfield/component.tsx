import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/textfield';

import { textFieldDoc } from '../../../lib/docs/textfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TextFieldPage = () => (
  <ComponentPage doc={textFieldDoc} source={source} examples={examples} />
);
TextFieldPage.displayName = 'TextFieldPage';

export default TextFieldPage;
