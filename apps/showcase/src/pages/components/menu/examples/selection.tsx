import {
  Button,
  Menu,
  MenuItem,
  MenuTrigger,
  Submenu,
  SubmenuTrigger,
} from '@skonkwerks/patina';

const SortMenu = () => (
  <MenuTrigger>
    <Button>Sort</Button>
    <Menu>
      <SubmenuTrigger>
        <MenuItem id='by'>Sort by</MenuItem>
        <Submenu selectionMode='single' defaultSelectedKeys={['name']}>
          <MenuItem id='name'>Name</MenuItem>
          <MenuItem id='date'>Date</MenuItem>
        </Submenu>
      </SubmenuTrigger>
      <MenuItem id='reset'>Reset</MenuItem>
    </Menu>
  </MenuTrigger>
);
SortMenu.displayName = 'SortMenu';

export default SortMenu;
