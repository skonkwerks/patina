import {
  Button,
  Keyboard,
  Menu,
  MenuItem,
  MenuTrigger,
} from '@skonkwerks/patina';

const EditMenu = () => (
  <MenuTrigger>
    <Button>Edit</Button>
    <Menu>
      <MenuItem id='cut' textValue='Cut'>
        Cut
        <Keyboard className='ms-auto'>Ctrl+X</Keyboard>
      </MenuItem>
      <MenuItem id='copy' textValue='Copy'>
        Copy
        <Keyboard className='ms-auto'>Ctrl+C</Keyboard>
      </MenuItem>
      <MenuItem id='paste' textValue='Paste'>
        Paste
        <Keyboard className='ms-auto'>Ctrl+V</Keyboard>
      </MenuItem>
    </Menu>
  </MenuTrigger>
);
EditMenu.displayName = 'EditMenu';

export default EditMenu;
