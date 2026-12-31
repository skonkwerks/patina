import { useState } from 'react';

import { ThemeMode, type ThemeModeValue } from '@skonkwerks/patina';

const AppearanceMode = () => {
  const [mode, setMode] = useState<ThemeModeValue>('system');
  return (
    <div className='flex items-center gap-3 text-sm'>
      <ThemeMode
        aria-label='Mode of the example'
        mode={mode}
        onModeChange={setMode}
        systemLabel='System'
        lightLabel='Light'
        darkLabel='Dark'
      />
      <span role='status'>Mode: {mode}</span>
    </div>
  );
};
AppearanceMode.displayName = 'AppearanceMode';

export default AppearanceMode;
