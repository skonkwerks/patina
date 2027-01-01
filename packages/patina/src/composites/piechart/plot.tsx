'use client';

import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { PinnedTooltip } from '../cartesianchart/pinnedtooltip.js';
import { Center, Labels } from './drawing.js';
import {
  besideSlice,
  type Ring as RingPlace,
  type Slice,
  tooltipPlacement,
} from './geometry.js';
import { usePointing } from './pointing.js';
import { Ring } from './ring.js';
import type { pieChartStyles } from './styles.js';
import { SliceTooltip } from './tooltip.js';
import type { PieChartTooltip } from './types.js';
import { SegmentReadout, type SegmentWriter, TooltipWords } from './words.js';

type PiePlotProps = Readonly<{
  /** The plot's box, which the chart measures. */
  plotRef: RefObject<HTMLDivElement | null>;
  ring: RingPlace;
  slices: readonly Slice[];
  width: number;
  height: number;
  sizeStyle: CSSProperties;
  /** Whether the plot scrolls sideways in a narrower container. */
  isScrollable: boolean;
  isRightToLeft: boolean;
  /** What stands in the ring's place while there is no slice: a state's words. */
  state: ReactNode;
  /** The segment pointed at in the legend. */
  highlighted: string | undefined;
  labels: ComponentProps<typeof Labels>['labels'];
  places: ComponentProps<typeof Labels>['places'];
  measureLabel: ComponentProps<typeof Labels>['measure'];
  /** The donut's middle; none in a pie. */
  center:
    | Readonly<{ title: string | undefined; description: string | undefined }>
    | undefined;
  hasTooltip: boolean;
  options: PieChartTooltip | undefined;
  writer: SegmentWriter;
  seriesName: string | undefined;
  'aria-label': string | undefined;
  'aria-labelledby': string | undefined;
  'aria-description': string | undefined;
  styles: ReturnType<typeof pieChartStyles>;
}>;

/**
 * The plot: the ring with its labels and its middle, or a state's words in its place. While it has a
 * slice it carries the chart's name and is the one Tab stop from which the keyboard moves between
 * them, a press pinning the tooltip.
 */
export const PiePlot = ({
  plotRef,
  ring,
  slices,
  width,
  height,
  sizeStyle,
  isScrollable,
  isRightToLeft,
  state,
  highlighted,
  labels,
  places,
  measureLabel,
  center,
  hasTooltip,
  options,
  writer,
  seriesName,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  styles,
}: PiePlotProps) => {
  const id = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const { active, pinned, unpin, spoken, isFocusVisible, plotProps } =
    usePointing({ slices, ring, isRightToLeft, hasTooltip });
  const spokenKey = spoken?.segment.key;
  // The keyboard's slice is brought into view in a plot that scrolls, before its tooltip is placed.
  useLayoutEffect(() => {
    if (isScrollable && spokenKey !== undefined) {
      anchorRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }, [isScrollable, spokenKey]);

  const hasSlices = slices.length > 0;
  const isDrawn = hasSlices && width > 0;
  const middle =
    isDrawn &&
    center !== undefined &&
    (Boolean(center.title) || Boolean(center.description))
      ? { ...center, id: `${id}-center` }
      : undefined;
  const descriptions = [
    // The series' name says what the segments are parts of, unless the chart's name already does.
    { id: `${id}-series`, text: seriesName === ariaLabel ? '' : seriesName },
    { id: `${id}-description`, text: ariaDescription },
  ].filter(({ text }) => text !== undefined && text !== '');
  const describedBy = [...descriptions, middle]
    .flatMap((each) => (each === undefined ? [] : [each.id]))
    .join(' ');
  const semantics = hasSlices
    ? {
        role: 'application',
        'aria-roledescription': writer.words.roleDescription,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': describedBy === '' ? undefined : describedBy,
      }
    : undefined;
  const anchor = active === undefined ? undefined : besideSlice(active, ring);
  const words = { options, writer, styles };

  return (
    <div className={styles.frameBox()}>
      <div className={styles.pieFrame()}>
        <div
          ref={plotRef}
          {...plotProps}
          {...semantics}
          className={styles.plot({
            isFocusVisible: hasSlices && isFocusVisible,
          })}
          style={sizeStyle}
        >
          {isDrawn && (
            <div className={styles.pieDrawing()}>
              <Ring
                slices={slices}
                ring={ring}
                width={width}
                height={height}
                active={active}
                highlighted={highlighted}
                writer={writer}
                styles={styles}
              />
              {middle !== undefined && (
                <Center {...middle} ring={ring} styles={styles} />
              )}
              <Labels
                labels={labels}
                places={places}
                measure={measureLabel}
                styles={styles}
              />
            </div>
          )}
          {state !== undefined && <div className={styles.state()}>{state}</div>}
          {descriptions.map((each) => (
            <span key={each.id} id={each.id} hidden>
              {each.text}
            </span>
          ))}
          {anchor !== undefined && (
            <div
              ref={anchorRef}
              className={styles.pieAnchor()}
              style={{ left: anchor.x, top: anchor.y }}
            />
          )}
          <SegmentReadout {...words} segment={spoken?.segment} />
          {pinned !== undefined && anchor !== undefined && (
            <PinnedTooltip
              key={pinned.segment.key}
              anchor={{
                className: styles.pieAnchor(),
                place: { left: anchor.x, top: anchor.y },
              }}
              placement={tooltipPlacement(pinned)}
              width={options?.width ?? 'md'}
              onClose={unpin}
              closeLabel={writer.words.closeLabel}
              styles={styles}
            >
              {(headerId, close) => (
                <TooltipWords
                  {...words}
                  segment={pinned.segment}
                  headerId={headerId}
                  close={close}
                />
              )}
            </PinnedTooltip>
          )}
        </div>
      </div>
      {hasTooltip && isDrawn && pinned === undefined && active && (
        <SliceTooltip
          key={active.segment.key}
          {...words}
          slice={active}
          at={anchor}
          anchorRef={anchorRef}
        />
      )}
    </div>
  );
};
