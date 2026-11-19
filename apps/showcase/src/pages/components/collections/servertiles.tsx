import { IconServer2 } from '@tabler/icons-react';
import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import { GridList, GridListTile } from '@skonkwerks/patina';

import { servers } from './data.js';
import { chosenNames } from './selection.js';

/** Tiles in a grid, chosen with a press, and a line naming the ones chosen. */
const C = () => {
  const [selected, setSelected] = useState<Selection>(() => new Set(['web-1']));
  const names = chosenNames(servers, selected, (server) => server.name);
  return (
    <div className='flex w-full flex-col gap-2'>
      <GridList
        aria-label='Servers'
        layout='grid'
        selectionMode='multiple'
        selectedKeys={selected}
        onSelectionChange={setSelected}
        emptyState={{
          title: 'No servers yet',
          description: 'Servers you add appear here.',
        }}
        className='grid grid-cols-2 gap-3 p-3 sm:grid-cols-3'
      >
        {servers.map((server) => (
          <GridListTile key={server.id} id={server.id} textValue={server.name}>
            <IconServer2
              aria-hidden
              className='text-surface-foreground-muted size-8'
            />
            <span className='truncate font-medium'>{server.name}</span>
            <span className='text-surface-foreground-muted truncate text-xs'>
              {server.region}
            </span>
          </GridListTile>
        ))}
      </GridList>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {names.length === 0
          ? 'No servers selected'
          : `Selected: ${names.join(', ')}`}
      </p>
    </div>
  );
};
C.displayName = 'ServerTiles';

export default C;
