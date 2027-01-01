'use client';

import { type ReactNode, useCallback, useState } from 'react';

import type { cartesianChartStyles } from './styles.js';
import { TooltipContent, type TooltipContentProps } from './tooltipcontent.js';

/** The gap between the crosshair and a tooltip beside it, in pixels. */
export const TOOLTIP_GAP = 12;

/** Each tooltip's width (`tooltip.width`), as its class has it, to keep it in view. */
const TOOLTIP_WIDTH = { sm: '14rem', md: '18rem', lg: '24rem' };

/** How far a tooltip under or over the crosshair stands from the plot's end, in pixels. */
const PLOT_INSET = 8;

type TooltipPlace = Readonly<{
  /** The crosshair's place along the x axis, and that axis' length, to set the tooltip beside it. */
  at: number;
  length: number;
  placement: 'middle' | 'outside';
  /** Whether the x axis runs down the plot, so the tooltip stands under or over the crosshair. */
  isInverted: boolean;
}>;

type TooltipBoxProps = TooltipPlace &
  Readonly<{
    size: keyof typeof TOOLTIP_WIDTH;
    styles: ReturnType<typeof cartesianChartStyles>;
    children: ReactNode;
  }>;

/**
 * The tooltip beside the crosshair, as the pointer or the keyboard moves it. It stands on the side
 * of the crosshair with more room, over the point read only where neither side holds it, and lets the
 * pointer through.
 * It is inert: hidden from assistive technology, whose live readout says the same words as the
 * focus moves, and out of the focus order, so a link the app puts in it is reached only once the
 * tooltip is pinned.
 */
export const TooltipBox = ({
  at,
  length,
  placement: asked,
  isInverted,
  size,
  styles,
  children,
}: TooltipBoxProps) => {
  // Past an inverted plot's end the page may have no room for it; it then stands in the middle. Its
  // width is its own, so one look as it comes up settles it.
  const [isPastPage, setIsPastPage] = useState(false);
  const measureRef = useCallback((element: HTMLDivElement | null) => {
    if (element !== null) {
      const { left, right } = element.getBoundingClientRect();
      const page = element.ownerDocument.documentElement.clientWidth;
      setIsPastPage(left < 0 || right > page);
    }
  }, []);
  const placement =
    asked === 'outside' && isInverted && isPastPage ? 'middle' : asked;
  const isBefore = at < length / 2;
  const past = at + TOOLTIP_GAP;
  const short = length - at + TOOLTIP_GAP;
  // Past the plot, it is centered on the crosshair, less the nearer an end of the axis it stands.
  const shift = `-${String((at / Math.max(1, length)) * 100)}%`;
  const place = (() => {
    if (placement === 'outside') {
      return isInverted
        ? {
            insetInlineStart: `calc(100% + ${String(TOOLTIP_GAP)}px)`,
            top: at,
            transform: `translateY(${shift})`,
          }
        : {
            top: `calc(100% + ${String(TOOLTIP_GAP)}px)`,
            left: at,
            transform: `translateX(${shift})`,
          };
    }
    if (isInverted) {
      return {
        insetInlineEnd: PLOT_INSET,
        ...(isBefore ? { top: past } : { top: 'auto', bottom: short }),
      };
    }
    // Beside the crosshair, or, where that side is too narrow for it, as near as keeps it whole.
    const width = `min(${TOOLTIP_WIDTH[size]}, 100% - ${String(2 * PLOT_INSET)}px)`;
    const beside = isBefore
      ? `${String(past)}px`
      : `${String(at - TOOLTIP_GAP)}px - ${width}`;
    const inset = `${String(PLOT_INSET)}px`;
    return {
      left: `max(${inset}, min(${beside}, 100% - ${inset} - ${width}))`,
    };
  })();
  return (
    <div
      ref={measureRef}
      inert
      className={styles.tooltip({ width: size, placement })}
      style={place}
    >
      {children}
    </div>
  );
};

/** The tooltip of the series' values at the crosshair. */
export const Tooltip = ({
  at,
  length,
  placement,
  isInverted,
  text,
  ...content
}: TooltipPlace &
  TooltipContentProps &
  Readonly<{
    /** The range being chosen, written: the tooltip says it alone, in place of the values. */
    text: string | undefined;
  }>) => (
  <TooltipBox
    at={at}
    length={length}
    placement={placement}
    isInverted={isInverted}
    size={content.options?.width ?? 'md'}
    styles={content.styles}
  >
    {text === undefined ? (
      <TooltipContent {...content} />
    ) : (
      <div className={content.styles.tooltipHeader()}>{text}</div>
    )}
  </TooltipBox>
);
