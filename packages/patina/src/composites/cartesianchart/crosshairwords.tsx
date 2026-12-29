import type { RefObject } from 'react';

import type { Messages } from '../../internal/messages.js';
import type { ChartFormatters } from './formatters.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel } from './model.js';
import { PinnedTooltip } from './pinnedtooltip.js';
import { Readout } from './readout.js';
import type { cartesianChartStyles } from './styles.js';
import { Tooltip } from './tooltip.js';
import type { CartesianChartTooltip } from './types.js';
import { valuesAt } from './values.js';

type CrosshairWordsProps = Readonly<{
  /** Whether the plot is drawn and has a tooltip, so a tooltip may stand in it. */
  hasTooltips: boolean;
  /** The x the tooltip is pinned at, the x the crosshair stands at, and the x the readout says. */
  pinned: number | undefined;
  crosshair: number | undefined;
  spokenAt: number | undefined;
  /** The mark the pinned tooltip stands beside, and what closes it. */
  anchorRef: RefObject<HTMLDivElement | null>;
  onUnpin: () => void;
  geometry: ChartGeometry;
  width: number;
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
  anchorRef,
  onUnpin,
  geometry,
  width,
  shown,
  options,
  formatters,
  messages,
  styles,
}: CrosshairWordsProps) => {
  const content = { options, formats: formatters, words: messages, styles };
  const rowsAt = (x: number) => valuesAt(shown, x, geometry.positions);
  return (
    <>
      {hasTooltips && pinned !== undefined && (
        <>
          <div
            ref={anchorRef}
            className={styles.pinnedAnchor()}
            style={{ left: geometry.x.at(pinned) }}
          />
          <PinnedTooltip
            {...content}
            anchorRef={anchorRef}
            onClose={onUnpin}
            closeLabel={messages.closeLabel}
            x={pinned}
            rows={rowsAt(pinned)}
          />
        </>
      )}
      {hasTooltips && pinned === undefined && crosshair !== undefined && (
        <Tooltip
          {...content}
          x={crosshair}
          rows={rowsAt(crosshair)}
          at={geometry.x.at(crosshair)}
          plotWidth={width}
        />
      )}
      <Readout
        {...content}
        x={spokenAt}
        rows={spokenAt === undefined ? [] : rowsAt(spokenAt)}
      />
    </>
  );
};
