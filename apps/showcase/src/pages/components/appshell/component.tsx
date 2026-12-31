import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/appshell';

import { appShellDoc } from '../../../lib/docs/appshell.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AppShellPage = () => (
  <ComponentPage doc={appShellDoc} source={source} examples={examples} />
);
AppShellPage.displayName = 'AppShellPage';

export default AppShellPage;
