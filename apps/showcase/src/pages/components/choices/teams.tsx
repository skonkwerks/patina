import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import { MultiSelect } from '@skonkwerks/patina';

import { FIELD, teams } from './options.js';

/** What the button says is chosen: the names of up to two teams, or how many. */
const summaryOf = (selected: Selection) => {
  const names = teams
    .filter((team) => selected === 'all' || selected.has(team.id))
    .map((team) => team.label);
  if (names.length === 0) {
    return 'Any team';
  }
  return names.length <= 2 ? names.join(', ') : `${String(names.length)} teams`;
};

/** A multiple choice that can be searched, whose button sums up what is chosen. */
const C = () => {
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['design']),
  );
  return (
    <div className={FIELD}>
      <MultiSelect
        label='Teams'
        summary={summaryOf(selected)}
        searchLabel='Search teams'
        noMatchesLabel='No teams match'
        clearLabel='Clear'
        clearDisabledReason='Nothing is chosen'
        options={teams}
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
    </div>
  );
};
C.displayName = 'Teams';

export default C;
