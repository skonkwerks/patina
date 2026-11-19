import { useState } from 'react';

import { TextDropArea } from '@skonkwerks/patina';

/** A text area that also takes plain text dropped on it, added to its end. */
const C = () => {
  const [value, setValue] = useState('');
  return (
    <div className='w-72'>
      <TextDropArea
        label='Notes'
        description='Type, or drop plain text here to add it.'
        placeholder='What should the team know?'
        value={value}
        onChange={setValue}
        dropType='text/plain'
        onTextDrop={(text) =>
          setValue((current) => (current === '' ? text : `${current}\n${text}`))
        }
        dropErrorMessage='The dropped text could not be read.'
        dropRefusedMessage='Drop a single piece of plain text.'
      />
    </div>
  );
};
C.displayName = 'Notes';

export default C;
