import { useState } from 'react';

import { Tag, TagGroup } from '@skonkwerks/patina';

const Labels = () => {
  const [labels, setLabels] = useState(
    ['Urgent', 'Export', 'Fragile'].map((name) => ({ id: name, name })),
  );
  return (
    <TagGroup
      label='Labels'
      items={labels}
      emptyLabel='No labels'
      onRemove={(keys) =>
        setLabels((current) => current.filter(({ id }) => !keys.has(id)))
      }
    >
      {({ name }) => <Tag>{name}</Tag>}
    </TagGroup>
  );
};
Labels.displayName = 'Labels';

export default Labels;
