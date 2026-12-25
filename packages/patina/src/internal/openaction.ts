/**
 * The chevron that ends a row whose unit has a view of its own (its page), as `GridListRow` and
 * `TreeItem` draw it: one press on it opens that view. `label` names the chevron ("Open" and the
 * unit's name), and `onPress` does the opening, the same as the list's `onAction` does on the row.
 */
export type OpenAction = Readonly<{ label: string; onPress: () => void }>;
