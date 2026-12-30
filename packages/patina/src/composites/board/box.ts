import type { CSSProperties } from 'react';

import type { BoardPosition } from './types.js';

/** The room between two items, in pixels. */
export const GAP = 16;

/** Where a place is drawn on a board of this many columns, whatever its width. */
export const boxOf = (
  place: BoardPosition,
  columns: number,
  rowHeight: number,
): CSSProperties => ({
  insetInlineStart: `calc((100% + ${String(GAP)}px) * ${String(place.column / columns)})`,
  width: `calc((100% + ${String(GAP)}px) * ${String(place.columnSpan / columns)} - ${String(GAP)}px)`,
  top: place.row * (rowHeight + GAP),
  height: place.rowSpan * (rowHeight + GAP) - GAP,
});
