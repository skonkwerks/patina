import { Switch } from '@skonkwerks/patina';

const Autosave = () => (
  <Switch defaultSelected description='Changes are saved while you type.'>
    Save automatically
  </Switch>
);
Autosave.displayName = 'Autosave';

export default Autosave;
