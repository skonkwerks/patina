/** A position and size on the board, in columns and rows. */
export type BoardPosition = Readonly<{
  /** The first column, starting at `0` at the inline start. */
  column: number;
  /** The first row, starting at `0` at the top. */
  row: number;
  /** The width in columns. */
  columnSpan: number;
  /** The height in rows. */
  rowSpan: number;
}>;

/** The position of one item. The object is serializable as JSON. */
export type BoardPlacement = BoardPosition &
  Readonly<{
    /** The `id` of the item in `items`. */
    id: string;
    /**
     * Positions set by the user at narrower board widths, by the number of columns. Without an
     * entry, the position is derived from the full-width one.
     */
    byColumns?: Readonly<Record<number, BoardPosition>>;
  }>;

/** The positions of the items on the board. An item without an entry is not on the board. */
export type BoardLayout = readonly BoardPlacement[];

/** An item that can be placed on the board. Extend the type with the data that the item renders. */
export type BoardEntry = Readonly<{
  /** A unique identifier, stored in the layout. It must not change between sessions. */
  id: string;
  /** The title, displayed on the board and in the palette. */
  title: string;
  /** Text below the title in the palette. */
  description?: string;
  /** The initial width in columns. Defaults to a third of `columns`. */
  columnSpan?: number;
  /** The initial height in rows. Defaults to 2. */
  rowSpan?: number;
  /** The minimum width in columns. Defaults to 1. */
  minColumnSpan?: number;
  /** The minimum height in rows. Defaults to 1. */
  minRowSpan?: number;
}>;

/** The properties shared by `Board` and `BoardPalette`. Pass the same values to both. */
export type BoardData<Entry extends BoardEntry = BoardEntry> = Readonly<{
  /**
   * All available items, whether or not they are on the board. `Entry` is `BoardEntry` or a type
   * that extends it. Keep the array stable between renders.
   */
  items: readonly Entry[];
  /** The positions of the items on the board. */
  layout: BoardLayout;
  /** Called once when the user finishes moving, resizing, adding or removing an item. */
  onLayoutChange: (layout: BoardLayout) => void;
  /**
   * The number of columns at full width. The board has half as many below 720 pixels and one below
   * 440 pixels. Saved layouts depend on this value. Defaults to 6.
   */
  columns?: number;
}>;
