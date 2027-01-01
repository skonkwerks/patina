'use client';

import { IconChevronUp, IconPhoto, IconX } from '@tabler/icons-react';
import { type ReactNode, useId } from 'react';
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  type Key,
  Tag,
  TagGroup,
  TagList,
} from 'react-aria-components';

import { IconButton, iconButtonStyles } from '../../aria/iconbutton/index.js';
import type { Layer } from '../../internal/layer.js';
import { useMessages } from '../../internal/messages.js';
import { useTrayFocus } from './keptfocus.js';
import { useTrayStatus } from './status.js';
import { selectionTrayCardStyles, selectionTrayStyles } from './styles.js';

/** A selected item. */
export type SelectionTrayItem = Readonly<{
  /** A unique identifier within the tray. */
  id: Key;
  /** The name, displayed on the card and used in announcements. */
  name: string;
  /**
   * The square thumbnail, such as an `img` with an empty `alt`. A generic icon is displayed without
   * it.
   */
  picture?: ReactNode;
}>;

export type SelectionTrayProps = {
  /** The title, which is also the accessible name, such as "Compare". */
  title: string;
  /** The selected items, in display order. The tray is hidden when the array is empty. */
  items: readonly SelectionTrayItem[];
  /**
   * The maximum number of items, which determines the number of placeholders. The application must
   * enforce it.
   */
  maxCount: number;
  /** The primary action, such as a `Button` of size `sm`. */
  action: ReactNode;
  /** Called with the `id` of the item to remove from `items`. */
  onRemove: (id: Key) => void;
  /** Called when the tray is closed. Clear `items` in response. */
  onClose: () => void;
  /** Whether the cards are displayed (controlled). */
  isExpanded?: boolean;
  /** Whether the cards are initially displayed (uncontrolled). Defaults to `true`. */
  defaultExpanded?: boolean;
  /** Called when the cards are expanded or collapsed. */
  onExpandedChange?: (isExpanded: boolean) => void;
  /** The surface the tray is rendered on, which determines its colors. Defaults to `surface`. */
  layer?: Exclude<Layer, 'canvas'>;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * Displays the items selected for a common action, such as a comparison, with a card for each item
 * and placeholders for the remaining ones. The selection is controlled. Always render the tray, so
 * that the first item is announced; it is hidden while `items` is empty. Render it in the `tray`
 * slot of `AppShell`, or at the bottom of a dialog.
 */
export const SelectionTray = ({
  title,
  items,
  maxCount,
  action,
  onRemove,
  onClose,
  isExpanded,
  defaultExpanded = true,
  onExpandedChange,
  layer = 'surface',
  className,
}: SelectionTrayProps) => {
  const words = useMessages().selectionTray;
  const titleId = useId();
  const isEmpty = items.length === 0;
  const status = useTrayStatus(items, maxCount);
  const focusProps = useTrayFocus(isEmpty);
  const styles = selectionTrayStyles({ layer });
  const placesLeft = Math.max(maxCount - items.length, 0);
  return (
    <>
      {/* Always on the page, so the first item is announced too. */}
      <span role='status' className='sr-only'>
        {status}
      </span>
      {!isEmpty && (
        <section
          aria-labelledby={titleId}
          className={styles.tray({ className })}
          {...focusProps}
        >
          <Disclosure
            isExpanded={isExpanded}
            defaultExpanded={defaultExpanded}
            onExpandedChange={onExpandedChange}
            className='group/tray'
          >
            <div className={styles.header()}>
              <div className={styles.title()}>
                <span id={titleId} className={styles.titleText()}>
                  {title}
                </span>
                <span className={styles.count()}>
                  {words.countText(items.length, maxCount)}
                </span>
              </div>
              {action}
              <IconButton
                slot='trigger'
                size='sm'
                aria-label={words.itemsLabel}
              >
                <IconChevronUp aria-hidden className={styles.chevron()} />
              </IconButton>
              <IconButton
                size='sm'
                aria-label={words.closeLabel}
                hasTooltip
                onPress={onClose}
              >
                <IconX aria-hidden className={styles.icon()} />
              </IconButton>
            </div>
            <DisclosurePanel className={styles.panel()}>
              <div className={styles.row()}>
                <TagGroup
                  aria-labelledby={titleId}
                  onRemove={(keys) => keys.forEach((key) => onRemove(key))}
                >
                  <TagList items={items} className={styles.cards()}>
                    {(item) => (
                      <Tag
                        id={item.id}
                        textValue={item.name}
                        className={({ isFocusVisible }) =>
                          selectionTrayCardStyles({ isFocusVisible, layer })
                        }
                      >
                        <span className={styles.picture()}>
                          {item.picture ?? (
                            <IconPhoto aria-hidden className={styles.icon()} />
                          )}
                        </span>
                        <span className={styles.name()}>{item.name}</span>
                        <AriaButton
                          slot='remove'
                          className={(state) =>
                            iconButtonStyles({
                              ...state,
                              variant: 'ghost',
                              size: 'sm',
                              radius: 'full',
                            })
                          }
                        >
                          <IconX aria-hidden className={styles.icon()} />
                        </AriaButton>
                      </Tag>
                    )}
                  </TagList>
                </TagGroup>
                {Array.from({ length: placesLeft }, (_, place) => (
                  <p
                    key={place}
                    aria-hidden={place > 0 || undefined}
                    className={styles.place()}
                  >
                    {place === 0 && words.moreText(placesLeft)}
                  </p>
                ))}
              </div>
            </DisclosurePanel>
          </Disclosure>
        </section>
      )}
    </>
  );
};
