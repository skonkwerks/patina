import { tv } from 'tailwind-variants';

/**
 * An avatar's look. Its size is the `--avatar-size` variable, which `size` sets (24, 32 or 40
 * pixels) and a larger avatar, such as a profile's, sets in its `className`
 * (`[--avatar-size:4rem]`); a group's overlap is a share of it. The picture, the initials and the
 * dot are one SVG that scales with it. Without a picture the avatar is the neutral fill with the
 * initials in its foreground, which reaches the text contrast. The dot is its status tone, in its
 * shape; a neutral dot, such as "Offline", is a control's edge color, which stands out 3:1 from
 * every layer.
 * A faint edge in the same color, one pixel inside the outline, keeps a picture whose edges are the
 * page's color from melting into it.
 */
export const avatarStyles = tv({
  slots: {
    root: 'relative inline-block size-(--avatar-size) shrink-0 align-middle',
    svg: 'block size-full overflow-visible',
    fallback: 'fill-neutral',
    edge: 'stroke-control-border/40',
    initials: 'fill-neutral-foreground font-medium select-none',
    icon: 'text-neutral-foreground',
    image: 'transition-opacity duration-200 motion-reduce:transition-none',
    dot: '',
  },
  variants: {
    size: {
      sm: { root: '[--avatar-size:1.5rem]' },
      md: { root: '[--avatar-size:2rem]' },
      lg: { root: '[--avatar-size:2.5rem]' },
    },
    /** Under the avatar before it in a group: tucked 35% of its size beneath it. */
    isUnder: {
      true: { root: 'ms-[calc(var(--avatar-size)*-0.35)]' },
    },
    /** The picture has arrived: it fades in over the initials. */
    isLoaded: {
      true: { image: 'opacity-100' },
      false: { image: 'opacity-0' },
    },
    dotTone: {
      neutral: { dot: 'fill-control-border' },
      info: { dot: 'fill-info' },
      success: { dot: 'fill-success' },
      warning: { dot: 'fill-warning' },
      error: { dot: 'fill-error' },
    },
  },
  defaultVariants: { size: 'md' },
});

/** A group of avatars: one row, each after the first tucked under the one before it. */
export const avatarGroupStyles = tv({
  base: 'inline-flex items-center',
});
