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

/** One picked item, as its card shows it. */
export type SelectionTrayItem = Readonly<{
  id: Key;
  /** Its name, beside its picture, and what its remove control and the tray's status call it. */
  name: string;
  /**
   * Its picture, such as an `img` that fills its square (`size-full object-cover`) with no
   * alternative text of its own (`alt=''`), since the name is beside it; a plain mark without one.
   */
  picture?: ReactNode;
}>;

export type SelectionTrayProps = {
  /** What the picked items are for: the tray's title and its name, such as "Compare". */
  title: string;
  /** The picked items, in the order they were picked. With none, the tray is not shown. */
  items: readonly SelectionTrayItem[];
  /**
   * The most items there can be: the empty places say how many more fit. The app keeps to it, such
   * as with a `disabledReason` on the control that picks one.
   */
  maxCount: number;
  /** What is done with the items, such as a `Button` of size `sm` that says "Compare (2)". */
  action: ReactNode;
  /** Called with the id of the item whose card was removed; the app takes it from `items`. */
  onRemove: (id: Key) => void;
  /**
   * Called when the tray is closed: the app clears what was picked, and the tray goes with it. An
   * app that asks first keeps the items until the answer, and the tray stays; its dialog then closes
   * with `close({ isOpenerRemoved: true })`, since the control that opened it goes with the tray.
   */
  onClose: () => void;
  /** Whether the cards are shown, held by the app, such as while the person changes page. */
  isExpanded?: boolean;
  /** Whether the cards are shown at first, when the app does not hold it: `true` unless given. */
  defaultExpanded?: boolean;
  /** Called as the person folds the tray to its title row, or opens it again. */
  onExpandedChange?: (isExpanded: boolean) => void;
  /** What the tray stands on: `surface` (the default) in the shell, `overlay` in a dialog. */
  layer?: Exclude<Layer, 'canvas'>;
  /** Layout only. */
  className?: string;
};

/**
 * What a person has picked so far for one action on all of it, such as products to compare: a bar
 * with a title, how many there are of the most there can be, the action, a control that folds it to
 * that one row, and one that closes it; under them a card for each item, with its picture, its name
 * and its remove control, and the places still empty. The app holds the items, always renders the
 * tray, and gives it an empty list to take it away: it is shown while there is something in it.
 *
 * It stands in `AppShell`'s `tray`, under the page, so it covers nothing, or at the bottom of a
 * dialog, since a modal makes the page's own inert. The cards are React Aria's tags: one Tab stop,
 * the arrow keys between them, and Delete or the remove control to remove one, after which the
 * focus goes to a card beside it. An item that comes or goes is announced politely, and adding one
 * never takes the focus. When the tray goes with the focus in it, as its close control or its action
 * empties it, the focus goes back to where it was before the tray, or to the page's heading.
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
