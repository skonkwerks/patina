import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/filetrigger';

import { fileTriggerDoc } from '../../../lib/docs/filetrigger.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const FileTriggerPage = () => (
  <ComponentPage doc={fileTriggerDoc} source={source} examples={examples} />
);
FileTriggerPage.displayName = 'FileTriggerPage';

export default FileTriggerPage;
