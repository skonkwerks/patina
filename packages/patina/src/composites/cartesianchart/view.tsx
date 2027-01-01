'use client';

import type { ReactNode } from 'react';

import { PendingStatus } from '../../spinner/pendingstatus.js';

type ViewInput = Readonly<{
  /** Whether any series has a value, those hidden included. */
  hasData: boolean;
  /** Whether what is hidden leaves nothing to draw. */
  isHidden: boolean;
  legendItems: readonly unknown[];
  /** What the pointer and the keys can reach. */
  positions: readonly unknown[];
  width: number;
  error: ReactNode;
  isPending: boolean;
  pendingText: string | undefined;
  emptyState: ReactNode;
  hasTooltip: boolean;
  hasLegend: boolean;
  hasLegendActions: boolean;
  isZoomable: boolean;
  hasZoomControls: boolean;
  hasTableView: boolean;
  /** Whether the chart's own controls stand in its holder's menu, not under the drawing. */
  hasMenu: boolean;
  isTableShown: boolean;
}>;

/** What the chart shows now, from its data, its state and the reader's choices. */
export type ChartView = Readonly<{
  hasData: boolean;
  /** A failed read or refresh, if any. */
  failure: ReactNode;
  /** What stands in the plot's place while there is nothing to draw: a state's words. */
  state: ReactNode;
  /** Whether the legend hides every series, which the drawing's place says. */
  isAllHidden: boolean;
  isDrawn: boolean;
  isTableView: boolean;
  /** Whether the plot is a Tab stop the keyboard moves the crosshair through. */
  isInteractive: boolean;
  plotRole: 'application' | 'img' | undefined;
  hasLegendShown: boolean;
  hasZoomControlsShown: boolean;
  /** Whether the row under the drawing stands: the legend, the choice of the chart or its table. */
  hasFooter: boolean;
}>;

/**
 * What the chart shows. With data, a failure stands above the drawing, which stays as last read;
 * without, a state stands in the plot's place: the failure, the pending words, or the empty state.
 * The plot's role does not wait for its first measure, so it is named from the first render: an
 * application the keyboard moves through while it has a tooltip or can be zoomed, a picture of the
 * data while it can do neither, and nothing in a state or with every series hidden, whose words
 * stand in its place.
 */
export const chartView = ({
  hasData,
  isHidden,
  legendItems,
  positions,
  width,
  error,
  isPending,
  pendingText,
  emptyState,
  hasTooltip,
  hasLegend,
  hasLegendActions,
  isZoomable,
  hasZoomControls,
  hasTableView,
  hasMenu,
  isTableShown,
}: ViewInput): ChartView => {
  // A falsy error is none, as `Table`'s is: `error={isError && <LoadFailure />}` gives `false`.
  const failure = error ? error : undefined;
  const state = hasData
    ? undefined
    : (failure ??
      (isPending && pendingText !== undefined ? (
        <PendingStatus text={pendingText} />
      ) : (
        emptyState
      )));
  const isAllHidden = hasData && isHidden;
  const isInteractive =
    (hasTooltip || isZoomable) && hasData && positions.length > 0;
  const hasZoomControlsShown = isZoomable && hasZoomControls;
  const hasLegendShown = hasLegend && legendItems.length > 1;
  return {
    hasData,
    failure,
    state,
    isAllHidden,
    isDrawn: hasData && !isAllHidden && width > 0,
    isTableView: hasTableView && isTableShown && hasData && !isAllHidden,
    isInteractive,
    plotRole:
      !hasData || isAllHidden
        ? undefined
        : isInteractive
          ? 'application'
          : 'img',
    hasLegendShown,
    hasZoomControlsShown,
    hasFooter:
      hasData &&
      (hasLegendShown ||
        hasLegendActions ||
        (!hasMenu && (hasZoomControlsShown || hasTableView))),
  };
};
