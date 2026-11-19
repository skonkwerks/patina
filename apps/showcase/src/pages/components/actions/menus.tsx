import { useState } from 'react';

import {
  ActionMenu,
  Button,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@skonkwerks/patina';

/** A menu opened from a button, and the vertical-dots menu of a row, each saying what was chosen. */
const C = () => {
  const [chosen, setChosen] = useState<string>();
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='flex items-center gap-3'>
        <MenuTrigger>
          <Button>Actions</Button>
          <Menu
            aria-label='Project actions'
            onAction={(key) => setChosen(String(key))}
          >
            <MenuItem id='Rename'>Rename</MenuItem>
            <MenuItem id='Duplicate'>Duplicate</MenuItem>
            <MenuItem id='Share'>Share</MenuItem>
          </Menu>
        </MenuTrigger>
        <ActionMenu
          aria-label='Actions for Invoice 1042'
          onAction={(key) => setChosen(String(key))}
        >
          <MenuItem id='Rename'>Rename</MenuItem>
          <MenuItem id='Duplicate'>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem id='Delete' isDestructive>
            Delete
          </MenuItem>
        </ActionMenu>
      </div>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        Chosen: {chosen ?? 'nothing yet'}
      </p>
    </div>
  );
};
C.displayName = 'Menus';

export default C;
