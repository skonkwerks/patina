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

/**
 * Who filters the commands as the person types: the palette, by their text, or the app, which holds
 * the search's text and passes the commands it found.
 */
type CommandPaletteSearch =
  | {
      /**
       * The search field's text, held by the app, which then filters and orders the commands
       * itself, such as through a search index that forgives a typo or knows another name: the
       * palette shows the commands it is given, in their order, and filters none. Without it the
       * palette filters them by their text.
       */
      inputValue: string;
      /** Called with the search field's new text as the person types or clears it. */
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
   * Runs a command, given its key. The palette closes once the command has run; when it returns a
   * promise, such as a navigation's (`navigate()` in TanStack Router), the palette holds open until
   * the promise settles, as a dialog does while a write started from it is pending: nothing
   * dismisses it, the command shows the pending spinner, and no other command runs. On a phone that matters: the palette is a sheet, and a router that puts
   * every scrolled element's position back once the new page renders would set a sheet closing as
   * the navigation starts back up, leaving it stuck over the page.
   */
  onAction?: (key: Key) => void | Promise<unknown>;
  /** Whether the palette is open; it is opened from state, by its shortcut or by a control. */
  isOpen: boolean;
  /** Called with `true` when the shortcut opens it, and with `false` when it closes. */
  onOpenChange: (isOpen: boolean) => void;
  /** The dialog's title, which also names the list of commands, such as "Commands". */
  title: string;
  /** Accessible name of the icon-only close control in the title row, such as "Close". */
  closeLabel: string;
  /** Accessible name of the search field, such as "Search commands". */
  searchLabel: string;
  /** A short hint in the search field, never a label: what it covers, such as "Search commands". */
  placeholder?: string;
  /** What the list says when the search matches no command, such as "No matching commands". */
  emptyText: string;
  /**
   * The key that opens the palette from anywhere on the page together with the platform's command
   * modifier (Command on Apple's systems, Control elsewhere), such as `k`. None by default: which
   * shortcut an application claims is its own choice.
   */
  shortcutKey?: string;
} & CommandPaletteSearch;

/**
 * A command palette: a search field over a list of commands in a modal, React Aria's `Autocomplete`
 * around a `Menu`. Typing filters the commands (by their text, ignoring case and accents, or, when
 * the app holds the search's text, as the app finds them), the arrow keys move through what is
 * left while the focus stays in the field, and Enter or a press runs a command (its `onAction`, or
 * the palette's) and closes the palette, once the palette's `onAction` has settled when it returns
 * a promise. Escape clears the search first, as every search field
 * does, and closes the palette once it is empty; the focus then returns to where it was. The
 * commands are `MenuItem`s, which may be grouped by `MenuSeparator`s; a command that cannot apply
 * now is left out of them, not disabled.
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
