'use client';

import {
  type CSSProperties,
  type RefObject,
  useEffect,
  useId,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';

import type { Messages } from '../../internal/messages.js';
import { PinnedTooltip } from '../cartesianchart/pinnedtooltip.js';
import type { VisibleSpan } from '../cartesianchart/scrollspan.js';
import { TooltipBox } from '../cartesianchart/tooltip.js';
import type { ChartView } from '../cartesianchart/view.js';
import type { Zoom } from '../cartesianchart/zoom.js';
import { ZoomBand } from '../cartesianchart/zoomband.js';
import type { LanesAt, LaneWriter } from './at.js';
import type { Cursor } from './cursor.js';
import type { LaneGeometry } from './geometry.js';
import type { Shown } from './model.js';
import { Moments } from './moments.js';
import { LanePlot } from './plot.js';
import type { LaneStyles } from './styles.js';
import type { LaneChartTooltip } from './types.js';
import { LaneReadout, LaneTooltipContent } from './words.js';

export type LanePlotAreaProps = Readonly<{
  plotRef: RefObject<HTMLDivElement | null>;
  view: ChartView;
  geometry: LaneGeometry;
  shown: Shown;
  sizeStyle: CSSProperties;
  span: VisibleSpan;
  isScrollable: boolean;
  /** Where the tooltip that follows stands in a plot that scrolls: over it. */
  tooltipLayer: HTMLElement | null;
  highlighted: string | undefined;
  cursor: Cursor;
  now: number | undefined;
  hasTooltip: boolean;
  tooltip: LaneChartTooltip | undefined;
  zoom: Zoom;
  valuesAt: (x: number) => LanesAt;
  formatX: (x: number) => string;
  moreText: (count: number) => string;
  writer: LaneWriter;
  words: Messages['laneChart'];
  shared: Messages['chart'];
  'aria-label': string | undefined;
  'aria-labelledby': string | undefined;
  'aria-description': string | undefined;
  styles: LaneStyles;
}>;

/**
 * The plot's area: the lanes, the times marked over them and their words, or a state's words in
 * their place. It carries the chart's name, and it is the Tab stop where the keyboard chooses a
 * time.
 */
export const LanePlotArea = ({
  plotRef,
  view,
  geometry,
  shown,
  sizeStyle,
  span,
  isScrollable,
  tooltipLayer,
  highlighted,
  cursor,
  now,
  hasTooltip,
  tooltip,
  zoom,
  valuesAt,
  formatX,
  moreText,
  writer,
  words,
  shared,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  styles,
}: LanePlotAreaProps) => {
  const descriptionId = `${useId()}-description`;
  const { crosshair, choosing, pinned, spokenAt } = cursor;
  const { isInteractive, plotRole, state, isAllHidden } = view;
  const isEmptyRange = zoom.span !== undefined && geometry.stops.length === 0;
  const isDrawn = view.isDrawn && !isEmptyRange;
  const rangeText = (() => {
    if (choosing === undefined) {
      return undefined;
    }
    const [from, to] = [choosing.from, choosing.to]
      .sort((a, b) => a - b)
      .map(formatX);
    return from === to || from === undefined || to === undefined
      ? from
      : shared.rangeText(from, to);
  })();
  const scrollMarkRef = useRef<HTMLDivElement>(null);
  // Where the keyboard goes is brought into view, as the focus is.
  useEffect(() => {
    if (spokenAt !== undefined) {
      scrollMarkRef.current?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [spokenAt, geometry.width]);

  const content = { options: tooltip, formatX, writer, styles };
  const placement = isScrollable ? 'middle' : (tooltip?.placement ?? 'middle');
  const isInLayer = tooltipLayer !== null;
  const following = isDrawn &&
    (hasTooltip || rangeText !== undefined) &&
    pinned === undefined &&
    crosshair !== undefined && (
      <TooltipBox
        at={geometry.x.at(crosshair) - (isInLayer ? span.from : 0)}
        length={isInLayer ? span.to - span.from : geometry.width}
        placement={placement}
        isInverted={false}
        size={tooltip?.width ?? 'md'}
        styles={styles}
      >
        {rangeText === undefined ? (
          <LaneTooltipContent
            {...content}
            at={valuesAt(crosshair)}
            partsLabel={shared.partsLabel}
          />
        ) : (
          <div className={styles.tooltipHeader()}>{rangeText}</div>
        )}
      </TooltipBox>
    );
  return (
    <div
      ref={plotRef}
      // With nothing to move through it still hears the focus leave, which it may have held.
      {...(isInteractive ? cursor.plotProps : cursor.idleProps)}
      role={plotRole}
      aria-roledescription={isInteractive ? words.roleDescription : undefined}
      aria-label={plotRole === undefined ? undefined : ariaLabel}
      aria-labelledby={plotRole === undefined ? undefined : ariaLabelledby}
      aria-describedby={
        plotRole === undefined || ariaDescription === undefined
          ? undefined
          : descriptionId
      }
      className={styles.plot({
        isFocusVisible: isInteractive && cursor.isFocusVisible,
        isChoosing: zoom.isChoosing,
      })}
      style={{
        ...sizeStyle,
        // A finger's drag along time chooses a range; across it, it still scrolls the page.
        touchAction:
          zoom.isZoomable && !isScrollable ? 'pan-y pinch-zoom' : undefined,
      }}
    >
      {isDrawn && (
        <LanePlot
          shown={shown}
          geometry={geometry}
          highlighted={highlighted}
          moreText={moreText}
          styles={styles}
        />
      )}
      {isDrawn && choosing !== undefined && (
        <ZoomBand
          geometry={{ isInverted: false, x: geometry.x, slotWidth: 0 }}
          from={choosing.from}
          to={choosing.to}
          styles={styles}
        />
      )}
      {isDrawn && (
        <Moments
          geometry={geometry}
          cursor={cursor.inView}
          crosshair={pinned ?? crosshair}
          now={now}
          formatX={formatX}
          words={words}
          styles={styles}
        />
      )}
      {isScrollable && spokenAt !== undefined && (
        <div
          ref={scrollMarkRef}
          className={styles.scrollMark()}
          style={{ left: geometry.x.at(spokenAt) }}
        />
      )}
      {state !== undefined && <div className={styles.state()}>{state}</div>}
      {isAllHidden && (
        <div className={styles.state()}>{words.allHiddenText}</div>
      )}
      {view.isDrawn && isEmptyRange && (
        <div className={styles.state()}>{shared.emptyRangeText}</div>
      )}
      {ariaDescription !== undefined && (
        <span id={descriptionId} hidden>
          {ariaDescription}
        </span>
      )}
      {isDrawn && hasTooltip && pinned !== undefined && (
        <PinnedTooltip
          anchor={{
            className: styles.pinnedAnchor({ isInverted: false }),
            place: { left: geometry.x.at(pinned) },
          }}
          placement={placement === 'outside' ? 'bottom' : 'end top'}
          width={tooltip?.width ?? 'md'}
          onClose={cursor.unpin}
          closeLabel={shared.closeLabel}
          styles={styles}
        >
          {(headerId, close) => (
            <LaneTooltipContent
              {...content}
              at={valuesAt(pinned)}
              partsLabel={shared.partsLabel}
              headerId={headerId}
              close={close}
            />
          )}
        </PinnedTooltip>
      )}
      {tooltipLayer === null
        ? following
        : createPortal(following, tooltipLayer)}
      <LaneReadout
        {...content}
        at={
          spokenAt === undefined || pinned !== undefined
            ? undefined
            : valuesAt(spokenAt)
        }
        text={rangeText}
      />
    </div>
  );
};
