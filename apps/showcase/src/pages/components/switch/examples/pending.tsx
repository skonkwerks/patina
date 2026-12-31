import { Switch } from '@skonkwerks/patina';

const SavingSwitch = () => (
  <Switch isSelected isPending pendingText='Saving'>
    Share usage data
  </Switch>
);
SavingSwitch.displayName = 'SavingSwitch';

export default SavingSwitch;
