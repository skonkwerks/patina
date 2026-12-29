/** A heading's level: 1 for the page, 2 for a section, 3 and 4 for sections nested deeper. */
export type HeadingLevel = 1 | 2 | 3 | 4;

/** The heading element for each level. */
export const HEADING_TAGS = { 1: 'h1', 2: 'h2', 3: 'h3', 4: 'h4' } as const;

/**
 * The attribute that marks the page's own heading: `Header`'s on a page's heading (its `page`
 * look, which `Page` renders), or a level-1 `Hero`'s, on a page with no other heading.
 * `focusPageHeading` finds the heading by it. An attribute rather than the first `h1`, so a page
 * with another `h1` (an embedded document, a preview) still sends the focus to its own heading.
 */
export const PAGE_HEADING_ATTRIBUTE = 'data-page-heading';
