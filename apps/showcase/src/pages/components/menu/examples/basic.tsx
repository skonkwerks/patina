import { useState } from 'react';

import {
  Button,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@skonkwerks/patina';

const FileMenu = () => {
  const [action, setAction] = useState('none');
  return (
    <div className='flex items-center gap-3 text-sm'>
      <MenuTrigger>
        <Button>File</Button>
        <Menu onAction={(key) => setAction(String(key))}>
          <MenuItem id='rename'>Rename</MenuItem>
          <MenuItem id='move'>Move</MenuItem>
          <MenuSeparator />
          <MenuItem id='delete' isDestructive>
            Delete
          </MenuItem>
        </Menu>
      </MenuTrigger>
      <span role='status'>Last action: {action}</span>
    </div>
  );
};
FileMenu.displayName = 'FileMenu';

export default FileMenu;
