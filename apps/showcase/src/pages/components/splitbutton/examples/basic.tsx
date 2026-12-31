import { useState } from 'react';

import { Menu, MenuItem, SplitButton } from '@skonkwerks/patina';

const SaveButton = () => {
  const [action, setAction] = useState('none');
  return (
    <div className='flex items-center gap-3 text-sm'>
      <SplitButton
        menuLabel='More save actions'
        onPress={() => setAction('save')}
        menu={
          <Menu onAction={(key) => setAction(String(key))}>
            <MenuItem id='save-copy'>Save as a copy</MenuItem>
            <MenuItem id='save-template'>Save as a template</MenuItem>
          </Menu>
        }
      >
        Save
      </SplitButton>
      <span role='status'>Last action: {action}</span>
    </div>
  );
};
SaveButton.displayName = 'SaveButton';

export default SaveButton;
