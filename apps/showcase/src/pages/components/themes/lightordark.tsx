import { ThemeMode } from '@skonkwerks/patina';

import { useThemeMode } from '../../../hooks/theme.js';

const LABELS = { system: 'System', light: 'Light', dark: 'Dark' } as const;

/** The site's own mode, as the sidebar's button sets it. */
const LightOrDark = () => {
  const { mode, changeMode } = useThemeMode();
  return (
    <div className='flex items-center gap-3 text-sm'>
      <ThemeMode
        aria-label='Mode of the site'
        mode={mode}
        onModeChange={changeMode}
        systemLabel={LABELS.system}
        lightLabel={LABELS.light}
        darkLabel={LABELS.dark}
      />
      <span role='status'>{LABELS[mode]}</span>
    </div>
  );
};
LightOrDark.displayName = 'LightOrDark';

export default LightOrDark;
