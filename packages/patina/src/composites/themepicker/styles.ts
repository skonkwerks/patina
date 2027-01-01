import { tv } from 'tailwind-variants';

/** The theme picker's icon, at an icon button's size, and a theme's colors at its item's end. */
export const themePickerStyles = tv({
  slots: { icon: 'size-4', swatch: 'ms-auto h-4 w-20 shrink-0' },
});
