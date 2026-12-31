import { useState } from 'react';

import { ActionMenu, MenuItem, MenuSeparator } from '@skonkwerks/patina';

const InvoiceActions = () => {
  const [action, setAction] = useState('none');
  return (
    <div className='flex items-center gap-3 text-sm'>
      <span>Invoice 12</span>
      <ActionMenu
        aria-label='Actions for Invoice 12'
        onAction={(key) => setAction(String(key))}
      >
        <MenuItem id='edit'>Edit</MenuItem>
        <MenuItem id='duplicate'>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem id='delete'>Delete</MenuItem>
      </ActionMenu>
      <span role='status'>Last action: {action}</span>
    </div>
  );
};
InvoiceActions.displayName = 'InvoiceActions';

export default InvoiceActions;
