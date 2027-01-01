'use client';

import {
  type CSSProperties,
  type RefObject,
  useEffect,
  useId,
  useRef,
} from 'react';

import type { Messages } from '../../internal/messages.js';
import { useCrosshair } from './crosshair.js';
import { CrosshairMark } from './crosshairmark.js';
import { CrosshairWords } from './crosshairwords.js';
import type { ChartFormatters } from './formatters.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel } from './model.js';
import { Plot } from './plot.js';
import type { VisibleSpan } from './scrollspan.js';
import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartTooltip } from './types.js';
import type { ChartView } from './view.js';
import type { Zoom } from './zoom.js';
import { ZoomBand } from './zoomband.js';

export type PlotAreaProps = Readonly<{
  /** The plot's box, which the chart measures. */
  plotRef: RefObject<HTMLDivElement | null>;
  view: ChartView;
  geometry: ChartGeometry;
  shown: readonly SeriesModel[];
  width: number;
  height: number;
  /** The plot's height, or its least height when it takes its container's. */
  sizeStyle: CSSProperties;
  /** The stretch of the plot in view, and whether the plot scrolls sideways. */
  span: VisibleSpan;
  isScrollable: boolean;
  /** Where the tooltip that follows the crosshair stands in a plot that scrolls: over it. */
  tooltipLayer: HTMLElement | null;
  isRightToLeft: boolean;
  /** The legend key of the series that stands out, if it is shown. */
  highlighted: string | undefined;
  hasBaselineEmphasis: boolean;
  hasTooltip: boolean;
  tooltip: CartesianChartTooltip | undefined;
  zoom: Zoom;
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
  span,
  isScrollable,
  tooltipLayer,
  isRightToLeft,
  highlighted,
  hasBaselineEmphasis,
  hasTooltip,
  tooltip,
  zoom,
  formatters,
  messages,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  idPrefix,
  styles,
}: PlotAreaProps) => {
  const descriptionId = `${useId()}-description`;
  const {
    crosshair,
    choosing,
    pinned,
    unpin,
    spokenAt,
    isFocusVisible,
    plotProps,
    idleProps,
  } = useCrosshair({
    positions: geometry.positions,
    scale: geometry.x,
    isRightToLeft,
    isInverted: geometry.isInverted,
    hasTooltip,
    zoom,
  });
  const rangeText = (() => {
    if (choosing === undefined) {
      return undefined;
    }
    const [from, to] = [choosing.from, choosing.to]
      .sort((a, b) => a - b)
      .map(formatters.xFull);
    return from === to || from === undefined || to === undefined
      ? from
      : messages.rangeText(from, to);
  })();
  // A finger's drag along the x axis chooses a range; across it, it still scrolls the page. A plot
  // that scrolls sideways keeps its scroll.
  const touchAction =
    zoom.isZoomable && !isScrollable
      ? geometry.isInverted
        ? 'pan-x pinch-zoom'
        : 'pan-y pinch-zoom'
      : undefined;
  const scrollMarkRef = useRef<HTMLDivElement>(null);
  // The keyboard's crosshair is brought into view, as the focus is, and again when the plot takes a
  // new width under it; the pointer's already is.
  useEffect(() => {
    if (spokenAt !== undefined) {
      scrollMarkRef.current?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [spokenAt, width]);
  const { isDrawn, isInteractive, plotRole, state, isAllHidden } = view;
  return (
    <div
      ref={plotRef}
      // With nothing to move through it still hears the focus leave, which it may have held.
      {...(isInteractive ? plotProps : idleProps)}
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
        isChoosing: zoom.isChoosing,
      })}
      style={{ ...sizeStyle, touchAction }}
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
      {isDrawn && choosing !== undefined && (
        <ZoomBand
          geometry={geometry}
          from={choosing.from}
          to={choosing.to}
          styles={styles}
        />
      )}
      {isDrawn && (hasTooltip || choosing !== undefined) && (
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
      {isScrollable && spokenAt !== undefined && !geometry.isInverted && (
        <div
          ref={scrollMarkRef}
          className={styles.scrollMark()}
          style={{ left: geometry.x.at(spokenAt) }}
        />
      )}
      {state !== undefined && <div className={styles.state()}>{state}</div>}
      {isAllHidden && (
        <div className={styles.state()}>{messages.allHiddenText}</div>
      )}
      {isDrawn &&
        geometry.view !== undefined &&
        geometry.positions.length === 0 && (
          <div className={styles.state()}>
            {geometry.zoom === undefined
              ? messages.noValueText
              : messages.emptyRangeText}
          </div>
        )}
      {ariaDescription !== undefined && (
        <span id={descriptionId} hidden>
          {ariaDescription}
        </span>
      )}
      <CrosshairWords
        hasTooltips={hasTooltip && isInteractive && isDrawn}
        rangeText={rangeText}
        pinned={pinned}
        crosshair={crosshair}
        spokenAt={spokenAt}
        onUnpin={unpin}
        geometry={geometry}
        width={width}
        height={height}
        span={span}
        isScrollable={isScrollable}
        tooltipLayer={tooltipLayer}
        shown={shown}
        options={tooltip}
        formatters={formatters}
        messages={messages}
        styles={styles}
      />
    </div>
  );
};
