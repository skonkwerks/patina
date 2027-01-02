import { tv } from 'tailwind-variants';

export const copyButtonStyles = tv({
  base: 'size-4',
  variants: {
    outcome: {
      none: '',
      copied: 'text-success',
      failed: 'text-error',
    },
  },
});
