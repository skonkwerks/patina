'use client';

import { createPortal } from 'react-dom';

import type { Messages } from '../../internal/messages.js';
import type { ChartFormatters } from './formatters.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel } from './model.js';
import { PinnedTooltip } from './pinnedtooltip.js';
import { Readout } from './readout.js';
import type { VisibleSpan } from './scrollspan.js';
import type { cartesianChartStyles } from './styles.js';
import { Tooltip } from './tooltip.js';
import { TooltipContent } from './tooltipcontent.js';
import type { CartesianChartTooltip } from './types.js';
import { valuesAt } from './values.js';

type CrosshairWordsProps = Readonly<{
  /** Whether the plot is drawn and has a tooltip, so a tooltip may stand in it. */
  hasTooltips: boolean;
  /** The x the tooltip is pinned at, the x the crosshair stands at, and the x the readout says. */
  pinned: number | undefined;
  crosshair: number | undefined;
  spokenAt: number | undefined;
  /** The range being chosen to zoom into, written, which the words say in place of the values. */
  rangeText: string | undefined;
  /** What closes the pinned tooltip. */
  onUnpin: () => void;
  geometry: ChartGeometry;
  width: number;
  height: number;
  span: VisibleSpan;
  /** Whether the plot scrolls sideways. */
  isScrollable: boolean;
  /** The part of a scrolling plot in view, which its tooltip stands in. */
  tooltipLayer: HTMLElement | null;
  shown: readonly SeriesModel[];
  options: CartesianChartTooltip | undefined;
  formatters: ChartFormatters;
  messages: Messages['chart'];
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The words at the crosshair: the tooltip pinned by a press (with the mark it stands beside), or
 * else the one that follows the crosshair, and the live readout, which says the values where the
 * keyboard moved the crosshair.
 */
export const CrosshairWords = ({
  hasTooltips,
  pinned,
  crosshair,
  spokenAt,
  rangeText,
  onUnpin,
  geometry,
  width,
  height,
  span,
  isScrollable,
  tooltipLayer,
  shown,
  options,
  formatters,
  messages,
  styles,
}: CrosshairWordsProps) => {
  const content = { options, formats: formatters, words: messages, styles };
  const rowsAt = (x: number) => valuesAt(shown, x, geometry.positions);
  const { isInverted } = geometry;
  const placement = isScrollable ? 'middle' : (options?.placement ?? 'middle');
  const pinnedPlacement =
    placement === 'outside'
      ? isInverted
        ? 'end'
        : 'bottom'
      : isInverted
        ? 'bottom end'
        : 'end top';
  // In a layer over the part in view, the crosshair's place is measured from that part's start.
  const isInLayer = tooltipLayer !== null && !isInverted;
  const tooltip = (hasTooltips || rangeText !== undefined) &&
    pinned === undefined &&
    crosshair !== undefined && (
      <Tooltip
        {...content}
        x={crosshair}
        rows={rowsAt(crosshair)}
        text={rangeText}
        at={geometry.x.at(crosshair) - (isInLayer ? span.from : 0)}
        length={isInverted ? height : isInLayer ? span.to - span.from : width}
        placement={placement}
        isInverted={isInverted}
      />
    );
  return (
    <>
      {hasTooltips && pinned !== undefined && (
        <PinnedTooltip
          anchor={{
            className: styles.pinnedAnchor({
              isInverted: geometry.isInverted,
            }),
            place: geometry.isInverted
              ? { top: geometry.x.at(pinned) }
              : { left: geometry.x.at(pinned) },
          }}
          placement={pinnedPlacement}
          width={options?.width ?? 'md'}
          onClose={onUnpin}
          closeLabel={messages.closeLabel}
          styles={styles}
        >
          {(headerId, close) => (
            <TooltipContent
              {...content}
              x={pinned}
              rows={rowsAt(pinned)}
              headerId={headerId}
              close={close}
            />
          )}
        </PinnedTooltip>
      )}
      {tooltipLayer === null ? tooltip : createPortal(tooltip, tooltipLayer)}
      <Readout
        {...content}
        x={spokenAt}
        rows={spokenAt === undefined ? [] : rowsAt(spokenAt)}
        text={spokenAt === undefined ? undefined : rangeText}
      />
    </>
  );
};
