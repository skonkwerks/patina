import { useState } from 'react';

import { TextDropArea } from '@skonkwerks/patina';

const Notes = () => {
  const [value, setValue] = useState('');
  return (
    <TextDropArea
      label='Notes'
      description='Drop plain text to append it.'
      value={value}
      onChange={setValue}
      dropType='text/plain'
      onTextDrop={(text) =>
        setValue((current) => (current === '' ? text : `${current}\n${text}`))
      }
      dropErrorMessage='The dropped text could not be read.'
      dropRefusedMessage='Drop a single piece of plain text.'
    />
  );
};
Notes.displayName = 'Notes';

export default Notes;
