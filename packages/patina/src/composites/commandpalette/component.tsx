'use client';

import { useState } from 'react';
import {
  Autocomplete,
  type Key,
  Menu as AriaMenu,
  type MenuProps as AriaMenuProps,
  useFilter,
} from 'react-aria-components';

import { Dialog, DialogModal } from '../../aria/dialog/index.js';
import { SearchField } from '../../aria/searchfield/index.js';
import { MenuPendingContext } from '../../internal/menupending.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import { useOpenShortcut } from './shortcut.js';
import { commandPaletteStyles } from './styles.js';

/** Whether the component or the application filters the commands. */
type CommandPaletteSearch =
  | {
      /**
       * The text of the search field (controlled). When set, the application filters and orders the
       * commands. Without it, the component filters commands by their text.
       */
      inputValue: string;
      /** Called when the text of the search field changes. Required with `inputValue`. */
      onInputChange: (value: string) => void;
    }
  | { inputValue?: undefined; onInputChange?: undefined };

export type CommandPaletteProps<T extends object> = Omit<
  AriaMenuProps<T>,
  | 'className'
  | 'style'
  | 'onAction'
  | 'onClose'
  | 'shouldCloseOnSelect'
  | 'renderEmptyState'
  | 'aria-label'
  | 'aria-labelledby'
> & {
  /**
   * Called with the `id` of the selected command. When it returns a promise, the palette stays open
   * with a progress indicator until the promise settles, and cannot be dismissed. Return the
   * promise of a navigation, so that the palette closes after the new page is rendered.
   */
  onAction?: (key: Key) => void | Promise<unknown>;
  /** Whether the palette is open. */
  isOpen: boolean;
  /** Called when the palette opens by `shortcutKey` or closes. */
  onOpenChange: (isOpen: boolean) => void;
  /** The title of the dialog, which also names the list of commands. */
  title: string;
  /** The accessible name of the close button. */
  closeLabel: string;
  /** The accessible name of the search field. */
  searchLabel: string;
  /**
   * Placeholder text for the search field, such as an example. It does not replace `searchLabel`.
   */
  placeholder?: string;
  /** The text displayed when no command matches. */
  emptyText: string;
  /**
   * A key that opens the palette in combination with Command on Apple platforms and Control on
   * others, such as `k`. Without it, there is no shortcut.
   */
  shortcutKey?: string;
} & CommandPaletteSearch;

/**
 * A modal dialog with a search field and a list of commands. Commands are `MenuItem`s, optionally
 * grouped by `MenuSeparator`. Omit commands that are not available instead of disabling them.
 */
export const CommandPalette = <T extends object>({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
  searchLabel,
  placeholder,
  emptyText,
  shortcutKey,
  inputValue,
  onInputChange,
  onAction,
  ...menu
}: CommandPaletteProps<T>) => {
  const { contains } = useFilter({ sensitivity: 'base' });
  // The command whose promise is pending: the palette holds open, as a dialog does while a write
  // started from it is pending, shows the spinner on that command, and takes no other.
  const [runningKey, setRunningKey] = useState<Key | null>(null);
  const [list, setList] = useState<HTMLDivElement | null>(null);
  useOpenShortcut(shortcutKey, () => onOpenChange(true));
  const styles = commandPaletteStyles();
  return (
    <DialogModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissDisabled={runningKey !== null}
      className={styles.modal()}
    >
      <Dialog title={title} closeLabel={closeLabel}>
        {({ close }) => (
          <Autocomplete
            // Without a filter, React Aria leaves the commands as they are given: the app's own.
            {...(inputValue === undefined
              ? { filter: contains }
              : { inputValue, onInputChange })}
          >
            <SearchField
              autoFocus
              aria-label={searchLabel}
              placeholder={placeholder}
            />
            <div className={styles.listFrame()}>
              <MenuPendingContext value={runningKey}>
                <AriaMenu
                  ref={setList}
                  {...menu}
                  aria-label={title}
                  // A command runs and the palette closes, as a menu closes when one of its items runs,
                  // but only once the command has run: React Aria's menu would close it at once, and,
                  // inside a `DialogTrigger`, close the trigger's state itself.
                  shouldCloseOnSelect={false}
                  onAction={(key) => {
                    if (runningKey !== null) {
                      return;
                    }
                    const ran = onAction?.(key);
                    if (ran instanceof Promise) {
                      setRunningKey(key);
                      const settle = () => {
                        setRunningKey(null);
                        close();
                      };
                      ran.then(settle, settle);
                    } else {
                      close();
                    }
                  }}
                  renderEmptyState={() => (
                    <p className={styles.empty()}>{emptyText}</p>
                  )}
                  className={styles.menu()}
                />
              </MenuPendingContext>
              <ScrollBars scroller={list} layer='overlay' />
            </div>
          </Autocomplete>
        )}
      </Dialog>
    </DialogModal>
  );
};
