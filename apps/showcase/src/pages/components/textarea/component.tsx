import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/textarea';

import { textAreaDoc } from '../../../lib/docs/textarea.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TextAreaPage = () => (
  <ComponentPage doc={textAreaDoc} source={source} examples={examples} />
);
TextAreaPage.displayName = 'TextAreaPage';

export default TextAreaPage;
