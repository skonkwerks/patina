import {
  Alert,
  BUILT_IN_THEMES,
  Button,
  Header,
  Stat,
  TextField,
} from '@skonkwerks/patina';

import { Banner } from '../../src/banner';
import { groups } from '../../src/docs';
import { GroupTabs } from '../../src/grouptabs';
import { Orders } from '../../src/orders';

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
      <Orders />
    </main>
  </>
);
ServerComponentPage.displayName = 'ServerComponentPage';

export default ServerComponentPage;
