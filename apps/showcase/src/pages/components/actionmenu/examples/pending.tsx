import { ActionMenu, MenuItem } from '@skonkwerks/patina';

const PendingActions = () => (
  <ActionMenu
    aria-label='Actions for Invoice 13'
    isPending
    onAction={() => undefined}
  >
    <MenuItem id='edit'>Edit</MenuItem>
  </ActionMenu>
);
PendingActions.displayName = 'PendingActions';

export default PendingActions;
