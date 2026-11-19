import type { ReactNode } from 'react';

import { MenuItem } from '@skonkwerks/patina';

/** A command: its icon beside its name, which is also the text the search matches. */
const C = ({
  id,
  icon,
  name,
}: {
  id: string;
  icon: ReactNode;
  name: string;
}) => (
  <MenuItem id={id} textValue={name}>
    {icon}
    {name}
  </MenuItem>
);
C.displayName = 'Command';

export default C;
