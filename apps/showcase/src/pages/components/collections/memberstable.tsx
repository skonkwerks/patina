import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

import { members } from './data.js';
import { chosenNames } from './selection.js';

/** A table whose rows are chosen with checkboxes, and a line naming who is chosen. */
const C = () => {
  const [selected, setSelected] = useState<Selection>(() => new Set(['ben']));
  const names = chosenNames(members, selected, (member) => member.name);
  return (
    <div className='flex w-full flex-col gap-2'>
      <Table
        aria-label='Team members'
        selectionMode='multiple'
        selectedKeys={selected}
        onSelectionChange={setSelected}
        emptyState={{
          title: 'No members yet',
          description: 'People invited to the team appear here.',
        }}
      >
        <TableHeader>
          <Column isRowHeader>Name</Column>
          <Column>Role</Column>
          <Column>Team</Column>
        </TableHeader>
        <TableBody items={members}>
          {(member) => (
            <Row id={member.id}>
              <Cell>{member.name}</Cell>
              <Cell>{member.role}</Cell>
              <Cell>{member.team}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {names.length === 0
          ? 'No one selected'
          : `Selected: ${names.join(', ')}`}
      </p>
    </div>
  );
};
C.displayName = 'MembersTable';

export default C;
