import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/progressbar';

import { progressBarDoc } from '../../../lib/docs/progressbar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ProgressBarPage = () => (
  <ComponentPage doc={progressBarDoc} source={source} examples={examples} />
);
ProgressBarPage.displayName = 'ProgressBarPage';

export default ProgressBarPage;
