import { useReducer } from 'react';

import { editSwapReducer } from '../lib/editswap.js';

/**
 * A section that turns into its editor in place and back: Edit (the opener) is pressed and the
 * editor takes the section's place, opener included; Save or Cancel leaves the editor and the
 * opener comes back. The element that held the focus is removed at each swap, so the focus would
 * fall to the page: the editor's first field takes it with `autoFocus` when the editor appears, and
 * the opener takes it back the same way through `openerProps`, once, when the editor was left, so a
 * page that has just loaded does not move the focus to its section.
 */
export const useEditSwap = () => {
  const [state, dispatch] = useReducer(editSwapReducer, 'shown');
  return {
    isEditing: state === 'editing',
    /** What the opener takes: the focus once the editor was left, and word back that it has it. */
    openerProps: {
      autoFocus: state === 'left',
      onFocus: () => dispatch('OPENER_FOCUSED'),
    },
    /** The opener was pressed: the section is its editor until it is left. */
    edit: () => dispatch('EDIT'),
    /** The editor was saved or cancelled: the opener is what comes back, and takes the focus. */
    leave: () => dispatch('LEAVE'),
  };
};
