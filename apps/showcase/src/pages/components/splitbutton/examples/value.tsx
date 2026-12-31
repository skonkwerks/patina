import { useState } from 'react';

import { Menu, MenuItem, SplitButton } from '@skonkwerks/patina';

const PrintButton = () => {
  const [copies, setCopies] = useState('1');
  return (
    <SplitButton
      menuLabel={`Number of copies: ${copies}`}
      menuContent={`${copies}×`}
      menu={
        <Menu onAction={(key) => setCopies(String(key))}>
          <MenuItem id='1'>1 copy</MenuItem>
          <MenuItem id='2'>2 copies</MenuItem>
          <MenuItem id='3'>3 copies</MenuItem>
        </Menu>
      }
    >
      Print
    </SplitButton>
  );
};
PrintButton.displayName = 'PrintButton';

export default PrintButton;
