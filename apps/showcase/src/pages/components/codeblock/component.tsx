import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/codeblock';

import { codeBlockDoc } from '../../../lib/docs/codeblock.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CodeBlockPage = () => (
  <ComponentPage doc={codeBlockDoc} source={source} examples={examples} />
);
CodeBlockPage.displayName = 'CodeBlockPage';

export default CodeBlockPage;
