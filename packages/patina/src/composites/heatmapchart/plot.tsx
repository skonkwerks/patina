'use client';

import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { FollowingTooltip } from '../cartesianchart/followingtooltip.js';
import { PinnedTooltip } from '../cartesianchart/pinnedtooltip.js';
import { CellMark, Cells } from './cells.js';
import type { ColorScale } from './colors.js';
import { boxOf, type Grid } from './geometry.js';
import type { HeatmapModel } from './model.js';
import { ColumnNames, RowNames } from './names.js';
import type { usePointing } from './pointing.js';
import type { HeatmapStyles } from './styles.js';
import type { HeatmapChartTooltip } from './types.js';
import { CellReadout, TooltipWords, type WrittenCell } from './words.js';

type HeatmapPlotProps = Readonly<{
  /** The plot's box, which the chart measures. */
  plotRef: RefObject<HTMLDivElement | null>;
  model: HeatmapModel;
  grid: Grid;
  scale: ColorScale;
  pointing: ReturnType<typeof usePointing>;
  /** The cell pointed at, written. */
  written: WrittenCell | undefined;
  formatCell: ((value: number) => string) | undefined;
  sizeStyle: CSSProperties;
  /** What stands in the cells' place while there are none: a state's words. */
  state: ReactNode;
  hasTooltip: boolean;
  options: HeatmapChartTooltip | undefined;
  seriesName: string;
  roleDescription: string;
  closeLabel: string;
  'aria-label': string | undefined;
  'aria-labelledby': string | undefined;
  'aria-description': string | undefined;
  styles: HeatmapStyles;
}>;

/**
 * The cells with the names of their rows and columns, or a state's words in their place. While it has
 * a cell it carries the chart's name and is the one Tab stop from which the keyboard moves between
 * them. Where the columns need more room than there is, they scroll beside the rows' names.
 */
export const HeatmapPlot = ({
  plotRef,
  model,
  grid,
  scale,
  pointing,
  written,
  formatCell,
  sizeStyle,
  state,
  hasTooltip,
  options,
  seriesName,
  roleDescription,
  closeLabel,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  styles,
}: HeatmapPlotProps) => {
  const id = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const hasCells = state === undefined;
  const isDrawn = hasCells && grid.width > 0 && grid.height > 0;
  const { spot, isPinned, unpin, isSpoken, isFocusVisible, plotProps } =
    pointing;
  const box = isDrawn && spot !== undefined ? boxOf(grid, spot) : undefined;
  // The keyboard's cell is brought into view before its tooltip is placed.
  const spokenKey =
    isSpoken && spot !== undefined ? `${spot.row},${spot.column}` : undefined;
  useLayoutEffect(() => {
    if (spokenKey !== undefined) {
      anchorRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }, [spokenKey]);

  const descriptions = [
    // The series' name says what the values are, unless the chart's name already does.
    { id: `${id}-series`, text: seriesName === ariaLabel ? '' : seriesName },
    { id: `${id}-description`, text: ariaDescription ?? '' },
  ].filter(({ text }) => text !== '');
  const semantics = hasCells
    ? {
        role: 'application',
        'aria-roledescription': roleDescription,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby':
          descriptions.map((each) => each.id).join(' ') || undefined,
      }
    : undefined;
  const words = { options, seriesName, styles };
  return (
    <div className={styles.frameBox()}>
      <div className={styles.frame()}>
        <div className={styles.sideAxis()}>
          {hasCells && (
            <RowNames
              names={model.rows}
              rows={grid.rows}
              spot={spot}
              styles={styles}
            />
          )}
        </div>
        <div
          ref={plotRef}
          {...plotProps}
          {...semantics}
          className={styles.plot({ isFocusVisible })}
          style={sizeStyle}
        >
          {isDrawn && (
            <Cells
              model={model}
              grid={grid}
              scale={scale}
              format={formatCell}
              styles={styles}
            />
          )}
          {isDrawn && spot !== undefined && (
            <CellMark spot={spot} grid={grid} styles={styles} />
          )}
          {state !== undefined && <div className={styles.state()}>{state}</div>}
          {descriptions.map((each) => (
            <span key={each.id} id={each.id} hidden>
              {each.text}
            </span>
          ))}
          {box !== undefined && (
            <div
              ref={anchorRef}
              className={styles.cellAnchor()}
              style={{
                left: box.x,
                top: box.y,
                width: box.width,
                height: box.height,
              }}
            />
          )}
          <CellReadout
            written={isSpoken ? written : undefined}
            options={options}
            styles={styles}
          />
          {isPinned && box !== undefined && written !== undefined && (
            <PinnedTooltip
              anchor={{
                className: styles.cellAnchor(),
                place: {
                  left: box.x + box.width / 2,
                  top: box.y,
                  height: box.height,
                },
              }}
              placement='top'
              width={options?.width ?? 'sm'}
              onClose={unpin}
              closeLabel={closeLabel}
              styles={styles}
            >
              {(headerId, close) => (
                <TooltipWords
                  {...words}
                  written={written}
                  headerId={headerId}
                  close={close}
                />
              )}
            </PinnedTooltip>
          )}
        </div>
        {hasCells && (
          <ColumnNames
            names={model.columns}
            grid={grid}
            spot={spot}
            styles={styles}
          />
        )}
      </div>
      {hasTooltip &&
        !isPinned &&
        box !== undefined &&
        written !== undefined && (
          <FollowingTooltip
            key={written.name}
            anchorRef={anchorRef}
            at={box}
            placement='top'
            width={options?.width ?? 'sm'}
            styles={styles}
          >
            <TooltipWords {...words} written={written} />
          </FollowingTooltip>
        )}
    </div>
  );
};
