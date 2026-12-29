import { TooltipContent, type TooltipContentProps } from './tooltipcontent.js';

/** The gap between the crosshair and a tooltip beside it, in pixels. */
export const TOOLTIP_GAP = 12;

type TooltipProps = TooltipContentProps &
  Readonly<{
    /** The crosshair's place in the plot, and the plot's width, to set the tooltip beside it. */
    at: number;
    plotWidth: number;
  }>;

/**
 * The tooltip beside the crosshair, as the pointer or the keyboard moves it. It stands on the side
 * of the crosshair with more room, so it never covers the point read, and lets the pointer through.
 * It is inert: hidden from assistive technology, whose live readout says the same words as the
 * focus moves, and out of the focus order, so a link the app puts in it is reached only once the
 * tooltip is pinned.
 */
export const Tooltip = ({ at, plotWidth, ...content }: TooltipProps) => (
  <div
    inert
    className={content.styles.tooltip({
      width: content.options?.width ?? 'md',
    })}
    style={
      at < plotWidth / 2
        ? { left: at + TOOLTIP_GAP }
        : { right: plotWidth - at + TOOLTIP_GAP }
    }
  >
    <TooltipContent {...content} />
  </div>
);
