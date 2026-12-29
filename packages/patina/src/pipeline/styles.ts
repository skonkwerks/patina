import { tv } from 'tailwind-variants';

/**
 * Stages in order, as their container's width allows: in a column, each stage under the one
 * before with an arrow pointing down between; in a row once the container gives every stage about
 * 10rem (`rowFrom`, which the number of stages sets), every stage the same width and height, the
 * arrows standing in the gaps (absolute, as wide as the gap). Each stage is a tile on the layer the
 * pipeline does not stand on, so it reads as a step: the canvas on a surface, a surface on the
 * canvas or an overlay.
 */
export const pipelineStyles = tv({
  slots: {
    root: '@container',
    list: 'flex flex-col gap-3',
    stage: 'relative flex min-w-0 flex-1 flex-col items-center gap-3',
    arrow: 'flex rotate-90 justify-center [&>svg]:size-5',
    tile: 'w-full min-w-0 flex-1 rounded-lg px-4 py-3',
  },
  variants: {
    layer: {
      canvas: { arrow: 'text-canvas-foreground-muted', tile: 'bg-surface' },
      surface: { arrow: 'text-surface-foreground-muted', tile: 'bg-canvas' },
      overlay: { arrow: 'text-overlay-foreground-muted', tile: 'bg-surface' },
    },
    // The container width from which the stages stand in a row: 10rem a stage and 2.5rem a gap.
    rowFrom: {
      sm: {
        list: '@sm:flex-row @sm:gap-10',
        stage: '@sm:flex-row',
        arrow:
          '@sm:absolute @sm:-start-10 @sm:w-10 @sm:rotate-0 rtl:@sm:rotate-180',
        tile: '@sm:self-stretch',
      },
      xl: {
        list: '@xl:flex-row @xl:gap-10',
        stage: '@xl:flex-row',
        arrow:
          '@xl:absolute @xl:-start-10 @xl:w-10 @xl:rotate-0 rtl:@xl:rotate-180',
        tile: '@xl:self-stretch',
      },
      '3xl': {
        list: '@3xl:flex-row @3xl:gap-10',
        stage: '@3xl:flex-row',
        arrow:
          '@3xl:absolute @3xl:-start-10 @3xl:w-10 @3xl:rotate-0 rtl:@3xl:rotate-180',
        tile: '@3xl:self-stretch',
      },
      '5xl': {
        list: '@5xl:flex-row @5xl:gap-10',
        stage: '@5xl:flex-row',
        arrow:
          '@5xl:absolute @5xl:-start-10 @5xl:w-10 @5xl:rotate-0 rtl:@5xl:rotate-180',
        tile: '@5xl:self-stretch',
      },
      '7xl': {
        list: '@7xl:flex-row @7xl:gap-10',
        stage: '@7xl:flex-row',
        arrow:
          '@7xl:absolute @7xl:-start-10 @7xl:w-10 @7xl:rotate-0 rtl:@7xl:rotate-180',
        tile: '@7xl:self-stretch',
      },
      never: {},
    },
  },
  defaultVariants: { layer: 'surface', rowFrom: 'xl' },
});
