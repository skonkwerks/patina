'use client';

import {
  type ComponentProps,
  memo,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import type { Messages } from '../../internal/messages.js';
import { FollowingTooltip } from '../cartesianchart/followingtooltip.js';
import { PinnedTooltip } from '../cartesianchart/pinnedtooltip.js';
import type { ChartView } from '../cartesianchart/view.js';
import type { Zoom } from '../cartesianchart/zoom.js';
import { ZoomBand } from '../cartesianchart/zoomband.js';
import { anchorX } from './bars.js';
import { stopAt } from './geometry.js';
import type { Reach } from './reach.js';
import { Reached } from './reached.js';
import { type MarksProps, Spans } from './spans.js';
import { Track, Uprights } from './track.js';
import { StopTooltipContent } from './words.js';

const Svg = ({
  height,
  children,
  ...props
}: Pick<MarksProps, 'geometry' | 'highlighted' | 'styles'> &
  Readonly<{ height: number; children: ReactNode }>) => (
  <svg
    width={props.geometry.width}
    height={height}
    className={props.styles.svg()}
  >
    <Uprights {...props} height={height} />
    {children}
  </svg>
);

/** The marks alone, not drawn again as the pointer moves over them. */
const TrackMarks = memo((props: MarksProps) => (
  <Svg {...props} height={props.rowHeight}>
    <Track {...props} />
  </Svg>
));
TrackMarks.displayName = 'TrackMarks';
const RowMarks = memo((props: MarksProps) => (
  <Svg {...props} height={props.rowHeight * props.geometry.rows.length}>
    <Spans {...props} />
  </Svg>
));
RowMarks.displayName = 'RowMarks';

export type TimelinePlotProps = Omit<MarksProps, 'isNamed'> &
  Readonly<{
    plotRef: RefObject<HTMLDivElement | null>;
    /** Where the range being chosen ends, on the axis, which stays in view. */
    rangeRef: RefObject<HTMLDivElement | null>;
    view: ChartView;
    /** What stands in the rows' place, if anything does. */
    state: ReactNode;
    /** The height of what stands over the plot. */
    headHeight: number;
    /** The height kept for a state's words. */
    stateHeight: number;
    isScrollable: boolean;
    reach: Reach;
    selected: string | undefined;
    hasTooltip: boolean;
    zoom: Zoom;
    /** The fill of the row pointed at, and of the one selected. */
    fills: ReactNode;
    words: Messages['timelineChart'];
    shared: Messages['chart'];
    'aria-label': string | undefined;
    'aria-labelledby': string | undefined;
    'aria-description': string | undefined;
  }>;

/**
 * The plot: the events' row, which stays under the axis as the others scroll, and a row for each
 * span, or a state's words in their place. It carries the chart's name and is one Tab stop, from
 * which the keyboard moves through the rows and what happened in each.
 */
export const TimelinePlot = ({
  plotRef,
  rangeRef,
  view,
  state,
  headHeight,
  stateHeight,
  isScrollable,
  reach,
  selected,
  hasTooltip,
  zoom,
  fills,
  words,
  shared,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  ...marks
}: TimelinePlotProps) => {
  const { geometry, rowHeight, options, writer, styles } = marks;
  const { bands, hasTrack } = geometry;
  const { isInteractive, plotRole } = view;
  const { place, choosing, pinned } = reach;
  const descriptionId = `${useId()}-description`;
  const anchorRef = useRef<HTMLDivElement>(null);
  const isDrawn = view.isDrawn && state === undefined;

  const band = place && bands[place.band];
  const stop = stopAt(bands, place);
  const spokenKey = reach.isSpoken ? stop?.key : undefined;
  // Where the keyboard goes is brought into view, clear of what stays at the edges; its tooltip
  // follows.
  useLayoutEffect(() => {
    if (spokenKey !== undefined) {
      anchorRef.current?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [spokenKey]);

  const rangeText = (() => {
    if (choosing === undefined) {
      return undefined;
    }
    const from = writer.time(Math.min(choosing.from, choosing.to));
    const to = writer.time(Math.max(choosing.from, choosing.to));
    return from === to ? from : shared.rangeText(from, to);
  })();
  const reached = (isOnTrack: boolean) => {
    if (
      band === undefined ||
      stop === undefined ||
      place === undefined ||
      (band.row === undefined) !== isOnTrack
    ) {
      return null;
    }
    const top = isOnTrack ? 0 : (place.band - (hasTrack ? 1 : 0)) * rowHeight;
    const at = anchorX(band, stop, geometry, reach.enteredX);
    return (
      <>
        <Reached
          band={band}
          stop={stop}
          geometry={geometry}
          top={top}
          rowHeight={rowHeight}
          at={at}
          anchorRef={anchorRef}
          styles={styles}
        />
        {pinned !== undefined && (
          <PinnedTooltip
            key={stop.key}
            anchor={{
              className: styles.anchor(),
              place: { left: at, top, height: rowHeight },
            }}
            placement='top'
            width={options?.width ?? 'md'}
            onClose={reach.unpin}
            closeLabel={shared.closeLabel}
            styles={styles}
          >
            {(headerId, close) => (
              <StopTooltipContent
                band={band}
                stop={stop}
                options={options}
                writer={writer}
                styles={styles}
                headerId={headerId}
                close={close}
              />
            )}
          </PinnedTooltip>
        )}
      </>
    );
  };
  const range = choosing !== undefined && (
    <ZoomBand
      geometry={{ isInverted: false, x: geometry.x, slotWidth: 0 }}
      from={choosing.from}
      to={choosing.to}
      styles={styles}
    />
  );
  const tooltip: Pick<
    ComponentProps<typeof FollowingTooltip>,
    'placement' | 'width' | 'styles'
  > = { placement: 'top', width: options?.width ?? 'md', styles };
  const isSelected = selected !== undefined && band?.row?.id === selected;

  return (
    <>
      <div
        ref={plotRef}
        // With nothing to move through it still hears the focus leave, which it may have held.
        {...(isInteractive ? reach.plotProps : reach.idleProps)}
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
          isChoosing: zoom.isChoosing,
          hasState: state !== undefined,
        })}
        style={{
          minHeight: isDrawn ? undefined : stateHeight,
          // A finger's drag along time chooses a range; across it, it still scrolls the page.
          touchAction:
            zoom.isZoomable && !isScrollable ? 'pan-y pinch-zoom' : undefined,
        }}
      >
        {isDrawn && hasTrack && (
          <div
            data-track
            className={styles.trackCell()}
            style={{ top: headHeight, height: rowHeight }}
          >
            <TrackMarks {...marks} isNamed={isInteractive} />
            {range}
            {reached(true)}
          </div>
        )}
        {isDrawn && (
          <div
            className={styles.rows()}
            style={{ height: geometry.rows.length * rowHeight }}
          >
            {fills}
            <RowMarks {...marks} isNamed={isInteractive} />
            {range}
            {reached(false)}
          </div>
        )}
        {state !== undefined && <div className={styles.state()}>{state}</div>}
        {ariaDescription !== undefined && (
          <span id={descriptionId} hidden>
            {ariaDescription}
          </span>
        )}
        {isInteractive && reach.isFocusVisible && (
          <div className={styles.focus()} />
        )}
        <div aria-live='polite' aria-atomic='true' className={styles.live()}>
          {reach.isSpoken && band !== undefined && stop !== undefined && (
            <p>
              {rangeText ??
                [
                  writer.stopText(band, stop, options),
                  ...(isSelected ? [words.selectedText] : []),
                ].join(', ')}
            </p>
          )}
        </div>
      </div>
      {isDrawn && rangeText !== undefined && choosing !== undefined && (
        <FollowingTooltip
          {...tooltip}
          anchorRef={rangeRef}
          at={{ x: geometry.x.at(choosing.to), y: 0 }}
        >
          <div className={styles.tooltipHeader()}>{rangeText}</div>
        </FollowingTooltip>
      )}
      {isDrawn &&
        hasTooltip &&
        rangeText === undefined &&
        pinned === undefined &&
        band !== undefined &&
        stop !== undefined &&
        place !== undefined && (
          <FollowingTooltip
            key={stop.key}
            {...tooltip}
            anchorRef={anchorRef}
            at={{
              x: anchorX(band, stop, geometry, reach.enteredX),
              y: place.band * rowHeight,
            }}
          >
            <StopTooltipContent
              band={band}
              stop={stop}
              options={options}
              writer={writer}
              styles={styles}
            />
          </FollowingTooltip>
        )}
    </>
  );
};
