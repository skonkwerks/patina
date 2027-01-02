import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/passwordfield';

import { passwordFieldDoc } from '../../../lib/docs/passwordfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PasswordFieldPage = () => (
  <ComponentPage doc={passwordFieldDoc} source={source} examples={examples} />
);
PasswordFieldPage.displayName = 'PasswordFieldPage';

export default PasswordFieldPage;
