import {
  Alert,
  BUILT_IN_THEMES,
  Button,
  CodeBlock,
  createShikiHighlight,
  Header,
  Stat,
  TextField,
} from '@skonkwerks/patina';

import { Banner } from '../../src/banner';
import { groups } from '../../src/docs';
import { GroupTabs } from '../../src/grouptabs';
import { Orders } from '../../src/orders';

const code = 'npm run build';

/**
 * Code highlighted on the server and passed to the client component as `lines`. The highlighter
 * stands in for Shiki, which this app does not install.
 */
const lines = createShikiHighlight({
  getLoadedLanguages: () => ['sh'],
  loadThemeSync: () => undefined,
  codeToTokensBase: (text) => [[{ content: text, color: '#000002' }]],
})(code, 'sh');

/** Patina imported by a server component itself, with no `'use client'` between them. */
const ServerComponentPage = () => (
  <>
    <Banner />
    <main className='flex flex-col gap-6 p-6'>
      <GroupTabs groups={groups} selected='servercomponent' />
      <Header title='Server component' />
      <Alert tone='info' title='Rendered by a server component' />
      <Stat label='Themes' value={BUILT_IN_THEMES.length} />
      <TextField label='Name' />
      <Button>Save</Button>
      <CodeBlock title='Terminal' code={code} lines={lines} />
      <Orders />
    </main>
  </>
);
ServerComponentPage.displayName = 'ServerComponentPage';

export default ServerComponentPage;
