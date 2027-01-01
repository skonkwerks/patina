import { BUILT_IN_THEMES, ThemeSwatch } from '@skonkwerks/patina';

const ThemeColors = () => (
  <ul className='flex w-full max-w-xs flex-col gap-3 text-sm'>
    {BUILT_IN_THEMES.map(({ id, name }) => (
      <li key={id} className='flex items-center gap-3'>
        <span className='w-24'>{name}</span>
        <ThemeSwatch theme={id} className='h-5 flex-1' />
      </li>
    ))}
  </ul>
);
ThemeColors.displayName = 'ThemeColors';

export default ThemeColors;
