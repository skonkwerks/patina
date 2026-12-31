import { Toggle, ToggleGroup } from '@skonkwerks/patina';

const ViewMode = () => (
  <ToggleGroup label='View' defaultSelectedKeys={['week']}>
    <Toggle id='day'>Day</Toggle>
    <Toggle id='week'>Week</Toggle>
    <Toggle id='month'>Month</Toggle>
  </ToggleGroup>
);
ViewMode.displayName = 'ViewMode';

export default ViewMode;
