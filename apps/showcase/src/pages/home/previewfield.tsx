import { Switch, TextField } from '@skonkwerks/patina';

import PreviewCard from './previewcard.js';

/** A field under its header, and a switch. */
const C = () => (
  <PreviewCard title='Fields' href='/components/text' linkLabel='Every field'>
    <TextField
      label='Project name'
      description='Shown at the top of every page.'
      defaultValue='Apollo'
    />
    <Switch defaultSelected>Notify the team</Switch>
  </PreviewCard>
);
C.displayName = 'PreviewField';

export default C;
