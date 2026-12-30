/** Where an item stands on the board and how much of it the item takes, in columns and rows. */
export type BoardPosition = Readonly<{
  /** The item's first column, counted from 0 at the start edge. */
  column: number;
  /** The item's first row, counted from 0 at the top. */
  row: number;
  /** How many columns it takes. */
  columnSpan: number;
  /** How many rows it takes. */
  rowSpan: number;
}>;

/** One item on the board, and its place. Plain data, so an app saves it as JSON. */
export type BoardPlacement = BoardPosition &
  Readonly<{
    /** The id of the item in `items`. */
    id: string;
    /**
     * Its place while the board has fewer columns, by their number, once a person has arranged the
     * board at that width. Without one, the board works the place out from the full width's.
     */
    byColumns?: Readonly<Record<number, BoardPosition>>;
  }>;

/** The items on the board and their places. An item that is not in it is off the board. */
export type BoardLayout = readonly BoardPlacement[];

/** What an item can be: its id and title, and the size it starts at and never goes below. */
export type BoardEntry = Readonly<{
  /** What the layout calls the item. It stays the same from one visit to the next. */
  id: string;
  /** The item's title, on the board and in the palette. */
  title: string;
  /** What the item shows, in a phrase, under its title in the palette. */
  description?: string;
  /** How many columns it takes when it is added: a third of the board's by default. */
  columnSpan?: number;
  /** How many rows it takes when it is added: 2 by default. */
  rowSpan?: number;
  /** The fewest columns it can be resized to: 1 by default. */
  minColumnSpan?: number;
  /** The fewest rows it can be resized to: 1 by default. */
  minRowSpan?: number;
}>;

/** What a `Board` and its `BoardPalette` share: give both the same. */
export type BoardData<Entry extends BoardEntry = BoardEntry> = Readonly<{
  /** Every item there is, on the board or not. */
  items: readonly Entry[];
  /** The items on the board and their places, held by the app. */
  layout: BoardLayout;
  /**
   * A person moved, resized, added or removed an item. It is called once, when they finish, so an
   * app can save the layout each time.
   */
  onLayoutChange: (layout: BoardLayout) => void;
  /**
   * How many columns the board has at its full width: 6 by default, of which two are a third and
   * three are half. Under 720 pixels it has half as many, and under 440 it has one. A saved layout
   * counts in these columns, so an app settles on a number before people save.
   */
  columns?: number;
}>;
