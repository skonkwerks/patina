import {
  Alert,
  BUILT_IN_THEMES,
  Button,
  Cell,
  Column,
  Header,
  Row,
  Stat,
  Table,
  TableBody,
  TableHeader,
  TextField,
} from '@skonkwerks/patina';

import { Banner } from '../../src/banner';
import { groups } from '../../src/docs';
import { GroupTabs } from '../../src/grouptabs';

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
      <Table aria-label='Orders' emptyState={{ title: 'No orders' }}>
        <TableHeader>
          <Column isRowHeader>Order</Column>
          <Column>Customer</Column>
        </TableHeader>
        <TableBody>
          <Row id='A-1041'>
            <Cell>A-1041</Cell>
            <Cell>Northwind</Cell>
          </Row>
        </TableBody>
      </Table>
    </main>
  </>
);
ServerComponentPage.displayName = 'ServerComponentPage';

export default ServerComponentPage;
