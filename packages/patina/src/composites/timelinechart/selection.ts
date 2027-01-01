'use client';

import { useCallback, useState } from 'react';

import type { TimelineChartProps } from './types.js';

/** The row selected: the app's while it holds it, or else the chart's own. */
export const useRowSelection = ({
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disallowEmptySelection = false,
}: Pick<
  TimelineChartProps,
  | 'selectionMode'
  | 'selectedKeys'
  | 'defaultSelectedKeys'
  | 'onSelectionChange'
  | 'disallowEmptySelection'
>) => {
  const [own, setOwn] = useState(defaultSelectedKeys?.[0]);
  const isSelectable = selectionMode === 'single';
  const selected = isSelectable
    ? selectedKeys === undefined
      ? own
      : selectedKeys[0]
    : undefined;
  // Kept from render to render, so the rows' names are not drawn again as the pointer moves.
  const select = useCallback(
    (id: string | undefined) => {
      setOwn(id);
      onSelectionChange?.(new Set(id === undefined ? [] : [id]));
    },
    [onSelectionChange],
  );
  /** Selects a row, or clears it when it is the one selected, unless one always is. */
  const toggle = useCallback(
    (id: string) => {
      if (id !== selected) {
        select(id);
      } else if (!disallowEmptySelection) {
        select(undefined);
      }
    },
    [selected, disallowEmptySelection, select],
  );
  return {
    isSelectable,
    selected,
    disallowEmptySelection,
    select,
    toggle,
  };
};

export type RowSelection = ReturnType<typeof useRowSelection>;
