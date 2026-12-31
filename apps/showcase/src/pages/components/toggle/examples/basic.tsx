import { useState } from 'react';

import { Toggle } from '@skonkwerks/patina';

const GridlinesToggle = () => {
  const [isSelected, setIsSelected] = useState(true);
  return (
    <Toggle isSelected={isSelected} onChange={setIsSelected}>
      Gridlines
    </Toggle>
  );
};
GridlinesToggle.displayName = 'GridlinesToggle';

export default GridlinesToggle;
