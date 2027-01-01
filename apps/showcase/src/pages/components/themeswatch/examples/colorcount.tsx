import { ThemeSwatch } from '@skonkwerks/patina';

const ColorCounts = () => (
  <div className='flex w-full max-w-xs flex-col gap-3'>
    {[3, 5, 10].map((count) => (
      <ThemeSwatch
        key={count}
        theme='catppuccin'
        colorCount={count}
        className='h-6'
      />
    ))}
  </div>
);
ColorCounts.displayName = 'ColorCounts';

export default ColorCounts;
