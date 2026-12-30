import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { mergeProps, useFocusRing, useLocale } from 'react-aria';

import { useMessages } from '../../internal/messages.js';
import { useBoardWidth } from './boardwidth.js';
import { boxOf, GAP } from './box.js';
import { BoardCell } from './cell.js';
import { BoardCells } from './cells.js';
import { BoardActionsContext } from './context.js';
import {
  columnsAt,
  DEFAULT_COLUMNS,
  layoutWith,
  leastSpansOf,
  placesAt,
  removeFromBoard,
} from './layout.js';
import { type Placed, rowsOf } from './places.js';
import { boardStyles } from './styles.js';
import type { BoardData, BoardEntry, BoardLayout } from './types.js';
import { useArranging } from './usearranging.js';
import { usePaletteDrop } from './usepalettedrop.js';

/** A row's height, in pixels, when the app does not say. */
const DEFAULT_ROW_HEIGHT = 96;

/** The rows an empty board shows, and those added under the last item while one is dragged. */
const SPARE_ROWS = 2;

export type BoardProps<Entry extends BoardEntry = BoardEntry> =
  BoardData<Entry> & {
    /** What the board is, for assistive technology: "Sales dashboard". */
    'aria-label': string;
    /** Draws an item, as a `BoardItem` with what it shows inside. */
    children: (item: Entry) => ReactElement;
    /** One row's height in pixels: 96 by default. There are 16 pixels between items. */
    rowHeight?: number;
    /** Shows the board with no controls to move, resize or remove an item. */
    isReadOnly?: boolean;
    /** What an empty board shows, such as an `EmptyState` that says how to add an item. */
    emptyState?: ReactNode;
    className?: string;
  };

/**
 * A dashboard a person arranges: charts, tables, figures or anything else in a grid of columns,
 * each a `BoardItem` that is dragged or stepped to a new place and size while the others make room.
 * It is not a kanban board. Every move also works from the keyboard and by a press alone.
 *
 * The app holds the layout, which is plain data, and saves it wherever it likes: `onLayoutChange`
 * is called once a change is finished, and `parseBoardLayout` reads what was saved. On a narrower
 * screen the board has fewer columns, and keeps its own arrangement for them. A `BoardPalette`
 * given the same data lists the items that are not on the board.
 *
 * A `CartesianChart` with `isFullHeight` fills its item and follows its size.
 */
export const Board = <Entry extends BoardEntry>({
  'aria-label': ariaLabel,
  items,
  layout,
  onLayoutChange,
  columns: fullColumns = DEFAULT_COLUMNS,
  children,
  rowHeight = DEFAULT_ROW_HEIGHT,
  isReadOnly = false,
  emptyState,
  className,
}: BoardProps<Entry>) => {
  const words = useMessages().board;
  const { direction: reading } = useLocale();
  const board = useRef<HTMLDivElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  const { focusProps, isFocusVisible } = useFocusRing();
  const width = useBoardWidth(board);
  const columns = columnsAt(width, fullColumns);
  const widths = { items, columns, fullColumns };
  const places = useMemo(
    () => placesAt(layout, { items, columns, fullColumns }),
    [layout, items, columns, fullColumns],
  );
  const pitch = {
    x: ((width ?? 0) + GAP) / columns,
    y: rowHeight + GAP,
  };

  // A removed item takes the focus with it, so the focus goes to the next one.
  const focusNext = useRef<
    ((now: BoardLayout) => HTMLElement | null | undefined) | undefined
  >(undefined);
  useEffect(() => {
    const next = focusNext.current?.(layout);
    focusNext.current = undefined;
    // An app may take a while over the change, and the person gone on to something else.
    if (next && next.ownerDocument.activeElement === next.ownerDocument.body) {
      next.focus();
    }
  }, [layout]);
  const moveControlOf = (id: string) =>
    board.current?.querySelector<HTMLElement>(
      `[data-board-item="${CSS.escape(id)}"] button`,
    );

  const arrange = (next: readonly Placed[]) =>
    onLayoutChange(layoutWith(layout, next, widths));
  const {
    arranging,
    preview: arrangedPlaces,
    status,
    say,
    begin,
    dragTo,
    step,
    finish,
    cancel,
  } = useArranging({
    isReadOnly,
    places,
    items,
    columns,
    fullColumns,
    pitch,
    onArranged: arrange,
  });
  const { dropProps, held, preview, isExpected } = usePaletteDrop({
    board,
    isDisabled: isReadOnly,
    places,
    items,
    columns,
    fullColumns,
    pitch,
    onDropped: arrange,
  });
  const shown = preview ?? arrangedPlaces;

  const remove = (id: string) => {
    const index = places.findIndex((place) => place.id === id);
    const next = places[index + 1] ?? places[index - 1];
    // An app may refuse the removal, and then the focus stays where it is.
    focusNext.current = (now) =>
      now.some((placement) => placement.id === id)
        ? undefined
        : ((next === undefined ? undefined : moveControlOf(next.id)) ??
          board.current);
    say(words.removedText(items.find((item) => item.id === id)?.title ?? ''));
    onLayoutChange(removeFromBoard(layout, id));
  };
  const taken = shown.find((place) => place.id === arranging?.id);
  const actions = {
    isReadOnly,
    arranging:
      arranging && taken
        ? {
            ...arranging,
            isPastMiddle:
              (arranging.kind === 'move'
                ? taken.column
                : taken.column + taken.columnSpan - 1) >=
              columns / 2,
          }
        : undefined,
    begin,
    dragTo,
    step,
    finish,
    cancel,
    remove,
    board,
  };

  // A step can take the item past what is seen; it is still gliding, so its landing place is shown.
  const { row, column, rowSpan, columnSpan } = taken ?? {};
  const isStepping = arranging?.means === 'steps';
  const kind = arranging?.kind;
  useEffect(() => {
    if (isStepping) {
      landing.current?.scrollIntoView({ block: 'nearest' });
      // Of an item taller than the window, the end with the control in use.
      const end =
        kind === 'resize'
          ? landing.current?.lastElementChild
          : landing.current?.firstElementChild;
      end?.scrollIntoView({ block: 'nearest' });
    }
  }, [isStepping, kind, row, column, rowSpan, columnSpan]);

  // Drawn again only when the app gives the board something new, so that a drag does not draw
  // every chart on the board again at each step.
  const drawn = useMemo(
    () =>
      new Map(items.map((item) => [item.id, { item, node: children(item) }])),
    [items, children],
  );

  const isDragging = arranging?.means === 'pointer';
  const isArranging = arranging !== undefined || isExpected;
  const isEmpty = shown.length === 0;
  const rows = isArranging
    ? rowsOf(places) + SPARE_ROWS
    : isEmpty
      ? SPARE_ROWS
      : 0;
  const shownRows = Math.max(rows, rowsOf(shown));
  const styles = boardStyles({ isEmpty, isFocusVisible });
  const target = shown.find(
    (place) => place.id === (held?.id ?? arranging?.id),
  );
  const heldStyle = (place: Placed): CSSProperties => {
    if (arranging === undefined) {
      return {};
    }
    const box = boxOf(arranging.origin, columns, rowHeight);
    if (arranging.kind === 'move') {
      return {
        ...box,
        translate: 'var(--board-drag-x, 0px) var(--board-drag-y, 0px)',
      };
    }
    // The pointer sizes the box between the least the item can be and the most there is room for.
    const least = leastSpansOf(drawn.get(place.id)?.item, columns, fullColumns);
    return {
      ...box,
      width: `clamp(${String(least.columnSpan * pitch.x - GAP)}px, ${String(arranging.origin.columnSpan * pitch.x - GAP)}px + var(--board-drag-x, 0px) * ${reading === 'rtl' ? '-1' : '1'}, ${String((columns - arranging.origin.column) * pitch.x - GAP)}px)`,
      height: `max(${String(least.rowSpan * pitch.y - GAP)}px, ${String(arranging.origin.rowSpan * pitch.y - GAP)}px + var(--board-drag-y, 0px))`,
    };
  };

  return (
    <BoardActionsContext value={actions}>
      <div
        {...mergeProps(dropProps, focusProps)}
        ref={board}
        role='group'
        aria-label={ariaLabel}
        tabIndex={-1}
        className={styles.root({ className })}
        style={{
          height: shownRows * pitch.y - GAP,
        }}
      >
        {isArranging && (
          <BoardCells
            columns={columns}
            rows={shownRows}
            rowHeight={rowHeight}
            target={target}
            targetRef={landing}
          />
        )}
        {places.map(({ id }) => {
          const place = shown.find((other) => other.id === id);
          const content = drawn.get(id);
          if (place === undefined || content === undefined) {
            return null;
          }
          const isMine = arranging?.id === id;
          const isHeld = isMine && isDragging;
          return (
            <BoardCell
              key={id}
              entry={content.item}
              className={styles.cell({
                isHeld,
                isRaised: isMine && !isHeld,
              })}
              style={
                isHeld ? heldStyle(place) : boxOf(place, columns, rowHeight)
              }
            >
              {content.node}
            </BoardCell>
          );
        })}
        {isEmpty && <div className={styles.empty()}>{emptyState}</div>}
        <span aria-live='assertive' className='sr-only'>
          <span key={status.key}>{status.text}</span>
        </span>
      </div>
    </BoardActionsContext>
  );
};
Board.displayName = 'Board';
