import { type CSSProperties, type RefObject, useId, useRef } from 'react';

import type { Messages } from '../../internal/messages.js';
import { useCrosshair } from './crosshair.js';
import { CrosshairMark } from './crosshairmark.js';
import { CrosshairWords } from './crosshairwords.js';
import type { ChartFormatters } from './formatters.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel } from './model.js';
import { Plot } from './plot.js';
import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartTooltip } from './types.js';
import type { ChartView } from './view.js';

type PlotAreaProps = Readonly<{
  /** The plot's box, which the chart measures. */
  plotRef: RefObject<HTMLDivElement | null>;
  view: ChartView;
  geometry: ChartGeometry;
  shown: readonly SeriesModel[];
  width: number;
  height: number;
  /** The plot's height, or its least height when it takes its container's. */
  sizeStyle: CSSProperties;
  isRightToLeft: boolean;
  /** The legend key of the series that stands out, if it is shown. */
  highlighted: string | undefined;
  hasBaselineEmphasis: boolean;
  hasTooltip: boolean;
  tooltip: CartesianChartTooltip | undefined;
  formatters: ChartFormatters;
  messages: Messages['chart'];
  /** The chart's name and summary, which the plot carries while it has a role. */
  'aria-label': string | undefined;
  'aria-labelledby': string | undefined;
  'aria-description': string | undefined;
  /** A prefix for the plot's clip paths' ids, unique on the page. */
  idPrefix: string;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The plot's area: the drawing, the crosshair over it and its words, or a state's words in its
 * place. It carries the chart's name and role, and while it has a tooltip it is the Tab stop the
 * keyboard moves the crosshair through, its press pinning the tooltip.
 */
export const PlotArea = ({
  plotRef,
  view,
  geometry,
  shown,
  width,
  height,
  sizeStyle,
  isRightToLeft,
  highlighted,
  hasBaselineEmphasis,
  hasTooltip,
  tooltip,
  formatters,
  messages,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  idPrefix,
  styles,
}: PlotAreaProps) => {
  const descriptionId = `${useId()}-description`;
  const anchorRef = useRef<HTMLDivElement>(null);
  const { crosshair, pinned, unpin, spokenAt, isFocusVisible, plotProps } =
    useCrosshair({
      positions: geometry.positions,
      scale: geometry.x,
      isRightToLeft,
    });
  const { isDrawn, isInteractive, plotRole, state, isAllHidden } = view;
  return (
    <div
      ref={plotRef}
      {...(isInteractive ? plotProps : undefined)}
      role={plotRole}
      aria-roledescription={
        isInteractive ? messages.roleDescription : undefined
      }
      aria-label={plotRole === undefined ? undefined : ariaLabel}
      aria-labelledby={plotRole === undefined ? undefined : ariaLabelledby}
      aria-describedby={
        plotRole === undefined || ariaDescription === undefined
          ? undefined
          : descriptionId
      }
      className={styles.plot({
        isFocusVisible: isInteractive && isFocusVisible,
      })}
      style={sizeStyle}
    >
      {isDrawn && (
        <Plot
          geometry={geometry}
          shown={shown}
          width={width}
          height={height}
          highlighted={highlighted}
          hasBaselineEmphasis={hasBaselineEmphasis}
          formatY={formatters.yFull}
          thresholdText={messages.thresholdText}
          idPrefix={idPrefix}
          styles={styles}
        />
      )}
      {isDrawn && hasTooltip && (
        <CrosshairMark
          geometry={geometry}
          shown={shown}
          width={width}
          height={height}
          highlighted={highlighted}
          crosshair={pinned ?? crosshair}
          styles={styles}
        />
      )}
      {state !== undefined && <div className={styles.state()}>{state}</div>}
      {isAllHidden && (
        <div className={styles.state()}>{messages.allHiddenText}</div>
      )}
      {ariaDescription !== undefined && (
        <span id={descriptionId} hidden>
          {ariaDescription}
        </span>
      )}
      <CrosshairWords
        hasTooltips={isInteractive && isDrawn}
        pinned={pinned}
        crosshair={crosshair}
        spokenAt={spokenAt}
        anchorRef={anchorRef}
        onUnpin={unpin}
        geometry={geometry}
        width={width}
        shown={shown}
        options={tooltip}
        formatters={formatters}
        messages={messages}
        styles={styles}
      />
    </div>
  );
};
