import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import { MultiSelect } from '@skonkwerks/patina';

const teams = [
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'sales', label: 'Sales' },
];

const OptionalTeamSelect = () => {
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['design']),
  );
  const names = teams
    .filter(({ id }) => selected === 'all' || selected.has(id))
    .map(({ label }) => label);
  return (
    <MultiSelect
      className='w-72'
      label='Teams'
      optionalText='(optional)'
      description='Only orders of these teams are displayed.'
      options={teams}
      selectedKeys={selected}
      onSelectionChange={setSelected}
      summary={names.length === 0 ? 'Any team' : names.join(', ')}
      searchLabel='Search teams'
      noMatchesLabel='No teams match'
      clearLabel='Clear'
      clearDisabledReason='No team is selected'
    />
  );
};
OptionalTeamSelect.displayName = 'OptionalTeamSelect';

export default OptionalTeamSelect;
