/*
 * The contract between `PanScroll` and the scroller it drives, such as a `MediaStrip` laid out as
 * one row. A scroll position cannot pass an end, so a glide that reaches one while still moving
 * shifts the scroller's items instead, and springs them back.
 */

/**
 * The CSS custom property `PanScroll` sets on the scroller while its items rebound past an end: a
 * length the scroller applies to its items as a horizontal shift. Unset, the items are not
 * shifted. `panScrollTargetStyles` names it, as Tailwind needs a literal.
 */
export const PAN_OVERSCROLL = '--pan-overscroll';

/**
 * The attribute `PanScroll` sets on the scroller while it drags, glides, or rebounds. The scroller
 * makes its items ignore the pointer then, so items passing under a still pointer do not churn
 * their hover state, and keeps them ready to move (`will-change`). `panScrollTargetStyles` names
 * it, as Tailwind needs a literal.
 */
export const PAN_MOVING = 'data-panning';

/**
 * The attribute that marks an item's drag handle inside what `PanScroll` drives, such as the
 * handle of a reorderable `MediaStripItem`, which sets it. On the handle of an item that can be
 * dragged, a mouse press picks the item up at once and never pans; anywhere else on such an item,
 * it pans when it moves before it has held still for half a second. On an item that cannot be
 * dragged, such as a disabled tile, a mouse press pans whenever it moves, from its handle too.
 */
export const PAN_DRAG_HANDLE = 'data-drag-handle';

/**
 * The attribute `PanScroll` sets on an item that can be dragged once a mouse press has held still
 * on it long enough to pick it up, until the press ends or the item's drag starts: the item shows
 * that the next move carries it, not the row. `panScrollTargetStyles` draws it, as Tailwind needs a
 * literal.
 */
export const PAN_HELD = 'data-held';
