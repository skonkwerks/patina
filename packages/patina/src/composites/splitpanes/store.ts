import {
  dividerRange,
  type MeasuredPane,
  moveDivider,
  type PaneLimits,
  pixelsOf,
  sizeLike,
  type SplitPaneSize,
} from './rules.js';

/** A pane as it registers itself, once it is on the page and at each change. */
export type RegisteredPane = Readonly<{
  element: HTMLElement;
  isHorizontal: boolean;
  defaultSize: SplitPaneSize | undefined;
  minSize: SplitPaneSize;
  maxSize: SplitPaneSize | undefined;
  isCollapsible: boolean;
  isCollapsed: boolean;
  /** Asks for the pane to collapse or expand, and returns once it has, or the app has refused. */
  setCollapsed: (isCollapsed: boolean) => void;
}>;

/** What a divider says of itself, all in percent of the two panes beside it. */
export type DividerState = Readonly<{
  /** The element id of the pane before the divider, which names it. */
  controls: string;
  value: number;
  min: number;
  max: number;
}>;

type Sizes = ReadonlyMap<string, SplitPaneSize>;

type Snapshot = Readonly<{
  /** The sizes the user gave, by pane. */
  sizes: Sizes;
  /** The dividers, each by the pane after it. */
  dividers: ReadonlyMap<string, DividerState>;
}>;

type Listed = Readonly<{ id: string; pane: RegisteredPane }>;

/** A divider on the move: what it started from, and where the user has taken it. */
type Move = {
  /** The index of the pane after the divider. */
  index: number;
  listed: readonly Listed[];
  measured: readonly MeasuredPane[];
  sizes: Sizes;
  total: number;
  /** The size asked for the pane before the divider, beyond its limits where the pointer is. */
  wanted: number;
  /** What was last asked of a pane, so the app is told once. */
  asked: Map<string, boolean>;
};

const EMPTY: Snapshot = { sizes: new Map(), dividers: new Map() };

const pixels = ({ element, isHorizontal }: RegisteredPane) => {
  const { width, height } = element.getBoundingClientRect();
  return isHorizontal ? width : height;
};

const totalOf = ({ element, isHorizontal }: RegisteredPane) =>
  (isHorizontal
    ? element.parentElement?.clientWidth
    : element.parentElement?.clientHeight) ?? 0;

const limitsOf = (pane: RegisteredPane, total: number): PaneLimits => ({
  min: pixelsOf(pane.minSize, total),
  max: pane.maxSize === undefined ? Infinity : pixelsOf(pane.maxSize, total),
  isCollapsible: pane.isCollapsible,
});

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

/**
 * The sizes of one `SplitPanes`. The panes register themselves, so they can be anything the app
 * renders, in any order and number; their order is that of the page. The store measures them, for
 * what the dividers say, and keeps the sizes the user gives by the dividers.
 */
export const createPaneStore = () => {
  const panes = new Map<string, RegisteredPane>();
  const listeners = new Set<() => void>();
  let snapshot = EMPTY;
  let observer: ResizeObserver | null = null;
  let move: Move | null = null;

  const publish = (next: Partial<Snapshot>) => {
    snapshot = { ...snapshot, ...next };
    for (const listener of listeners) {
      listener();
    }
  };

  const inOrder = (): Listed[] =>
    [...panes]
      .map(([id, pane]) => ({ id, pane }))
      .sort((a, b) =>
        a.pane.element.compareDocumentPosition(b.pane.element) &
        Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );

  const sizeOf = ({ id, pane }: Listed, sizes = snapshot.sizes) =>
    sizes.get(id) ?? pane.defaultSize;

  const measure = () => {
    const dividers = new Map<string, DividerState>();
    const listed = inOrder();
    for (const [index, after] of listed.entries()) {
      const before = listed[index - 1];
      if (before !== undefined) {
        const total = totalOf(before.pane);
        const size = pixels(before.pane);
        const pair = size + pixels(after.pane);
        const room = limitsOf(before.pane, total);
        const roomAfter = limitsOf(after.pane, total);
        const range = dividerRange(room, roomAfter, pair);
        const value = percent(size, pair);
        dividers.set(after.id, {
          controls: before.pane.element.id,
          value,
          // Where the panes have no room for their limits, the divider stands outside its range.
          min: Math.min(
            room.isCollapsible ? 0 : percent(range.min, pair),
            value,
          ),
          max: Math.max(
            roomAfter.isCollapsible ? 100 : percent(range.max, pair),
            value,
          ),
        });
      }
    }
    if (
      JSON.stringify([...dividers]) !== JSON.stringify([...snapshot.dividers])
    ) {
      publish({ dividers });
    }
  };

  /** The sizes to pass back as `defaultSize`: none for a pane that takes the room left. */
  const allSizes = () => {
    const sizes = new Map<string, SplitPaneSize>();
    for (const listed of inOrder()) {
      const size = sizeOf(listed);
      if (size !== undefined) {
        sizes.set(listed.id, size);
      }
    }
    return sizes;
  };

  /** Starts a move of the divider before the pane `id`. */
  const start = (id: string): Move | null => {
    const listed = inOrder();
    const index = listed.findIndex((each) => each.id === id);
    const before = listed[index - 1];
    if (before === undefined) {
      return null;
    }
    const total = totalOf(before.pane);
    return {
      index,
      listed,
      measured: listed.map(({ pane }) => ({
        ...limitsOf(pane, total),
        size: pane.isCollapsed ? 0 : pixels(pane),
        isCollapsed: pane.isCollapsed,
      })),
      sizes: snapshot.sizes,
      total,
      wanted: before.pane.isCollapsed ? 0 : pixels(before.pane),
      asked: new Map(),
    };
  };

  /**
   * The sizes in the panes' own units. Every expanded pane takes the size it has on the page, or the
   * room left would move panes away from the divider; a single pane without a size still takes the
   * room left. A collapsed pane keeps the size it expands to.
   */
  const inUnits = ({ listed, total }: Move, inPixels: readonly number[]) => {
    const expanded = listed.flatMap((each, index) =>
      panes.get(each.id)?.isCollapsed === true
        ? []
        : [{ each, size: inPixels[index] ?? 0 }],
    );
    const unsized = expanded.filter(({ each }) => sizeOf(each) === undefined);
    const next = new Map(snapshot.sizes);
    for (const { each, size } of expanded) {
      const like = sizeOf(each) ?? (unsized.length > 1 ? '0%' : undefined);
      if (like !== undefined) {
        next.set(each.id, sizeLike(like, size, total));
      }
    }
    return next;
  };

  /** Asks a pane to collapse or expand, once, and says whether it is so. */
  const ask = (id: string, isCollapsed: boolean, asked: Move['asked']) => {
    const last = asked.get(id) ?? panes.get(id)?.isCollapsed;
    if (last !== isCollapsed) {
      asked.set(id, isCollapsed);
      panes.get(id)?.setCollapsed(isCollapsed);
    }
    return panes.get(id)?.isCollapsed === isCollapsed;
  };

  const apply = (moved: Move, wanted: number) => {
    const resized = moveDivider(moved.measured, moved.index, wanted);
    // Each pane beside the divider is as it was at the start, or as this move asks.
    let isCollapse = false;
    for (const index of [moved.index - 1, moved.index]) {
      const listed = moved.listed[index];
      const measured = moved.measured[index];
      if (listed !== undefined && measured !== undefined) {
        const isCollapsed =
          resized?.change?.index === index
            ? resized.change.isCollapsed
            : measured.isCollapsed;
        const isDone = ask(listed.id, isCollapsed, moved.asked);
        if (!isDone && !isCollapsed) {
          // The app keeps the pane collapsed.
          return;
        }
        isCollapse ||= isDone && isCollapsed && !measured.isCollapsed;
      }
    }
    // A collapse changes no size: the other panes take the room while it lasts, and give it back.
    publish({
      sizes:
        resized === null || isCollapse
          ? moved.sizes
          : inUnits(moved, resized.sizes),
    });
  };

  /** Moves a divider by a key, which collapses no pane, and expands one the divider moves away from. */
  const step = (id: string, towards: 'start' | 'end', by: number) => {
    const started = start(id);
    const before = started?.measured[started.index - 1];
    const after = started?.measured[started.index];
    if (started === null || before === undefined || after === undefined) {
      return;
    }
    if (before.isCollapsed || after.isCollapsed) {
      const index = towards === 'end' ? started.index - 1 : started.index;
      const listed = started.listed[index];
      if (listed?.pane.isCollapsed === true) {
        ask(listed.id, false, started.asked);
      }
      return;
    }
    const range = dividerRange(before, after, before.size + after.size);
    if (range.min <= range.max) {
      const wanted = Math.min(
        Math.max(before.size + (towards === 'end' ? by : -by), range.min),
        range.max,
      );
      publish({
        sizes: inUnits(
          started,
          started.measured.map((each, index) => {
            if (index === started.index - 1) {
              return wanted;
            }
            return index === started.index
              ? before.size + after.size - wanted
              : each.size;
          }),
        ),
      });
    }
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read: () => snapshot,
    readOnServer: () => EMPTY,
    sizes: allSizes,
    register: (id: string, pane: RegisteredPane) => {
      observer ??= new ResizeObserver(measure);
      observer.observe(pane.element);
      panes.set(id, pane);
      measure();
      return () => {
        observer?.unobserve(pane.element);
        panes.delete(id);
      };
    },
    /** Measures the panes again, such as after the app reorders them. */
    measure,
    start: (id: string) => {
      move = start(id);
    },
    moveBy: (delta: number) => {
      if (move !== null) {
        move.wanted += delta;
        apply(move, move.wanted);
      }
    },
    stepBy: (id: string, delta: number) => {
      step(id, delta < 0 ? 'start' : 'end', Math.abs(delta));
    },
    /** Moves the divider as far as the panes' limits allow. */
    moveTo: (id: string, edge: 'start' | 'end') => {
      step(id, edge, Infinity);
    },
    /** Collapses or expands the pane before the divider, or the one after it where that one cannot. */
    toggle: (id: string) => {
      const listed = inOrder();
      const index = listed.findIndex((each) => each.id === id);
      const toggled = [listed[index - 1], listed[index]].find(
        (each) => each?.pane.isCollapsible,
      );
      if (toggled === undefined) {
        return false;
      }
      toggled.pane.setCollapsed(!toggled.pane.isCollapsed);
      return true;
    },
  };
};

export type PaneStore = ReturnType<typeof createPaneStore>;
