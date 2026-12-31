import { type ReactNode, use } from 'react';
import {
  composeRenderProps,
  Focusable,
  Tab as AriaTab,
  type TabProps as AriaTabProps,
  useLocale,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { DISABLED } from '../../internal/disabled.js';
import { focusRing } from '../../internal/focus.js';
import { Tooltip, TooltipTrigger } from '../tooltip/index.js';
import { TabSizeContext } from './context.js';

export const tabStyles = tv({
  extend: focusRing,
  base: 'cursor-pointer border-b-2 text-sm font-medium',
  variants: {
    // `sm` for a list of icons in a narrow column; the height is the same, so a press has room.
    size: { sm: 'px-2 py-2', md: 'px-3 py-2' },
    isSelected: {
      true: 'border-primary text-canvas-foreground',
      false:
        'text-canvas-foreground-muted hover:text-canvas-foreground border-transparent',
    },
    isDisabled: { true: DISABLED },
  },
  defaultVariants: { size: 'md' },
});

/** What stands in a tab with something at its end: its icon or text, then that, at the tab's end. */
export const tabContentStyles = tv({
  slots: {
    // Positioned, so the words for assistive technology stay in it, not at the page's end.
    root: 'relative flex items-center justify-between gap-1.5',
    end: 'flex shrink-0 items-center',
  },
});

/** Something at a tab's end, and what it says. */
export type TabEnd = Readonly<{
  /**
   * Something small, such as a warning icon or a count. It is a sign, not a control: a tab holds
   * nothing else to press.
   */
  content: ReactNode;
  /**
   * What it says, in words, which assistive technology reads after the tab's name, such as "2 faces
   * without a name".
   */
  label: string;
}>;

export type TabProps = Omit<AriaTabProps, 'className'> & {
  /**
   * The full name of a tab that shows only an icon: its tooltip, on hover and keyboard focus, and
   * its accessible name, unless `aria-label` gives another. A tab that shows its name in text
   * needs none.
   */
  tooltip?: string;
  /** A sign at the tab's end, after its icon or text; none when absent. */
  end?: TabEnd;
  /** Layout only: the tab's place in its list. */
  className?: string;
};

/**
 * One tab, which shows the `TabPanel` with its `id`; the selected one is underlined in the primary
 * color. One that shows only an icon gives its name as its `tooltip`; a sign that something in its
 * panel needs attention goes at its end (`end`).
 */
export const Tab = ({
  className,
  children,
  tooltip,
  end,
  render,
  'aria-label': ariaLabel,
  ...props
}: TabProps) => {
  const size = use(TabSizeContext);
  const { locale } = useLocale();
  const styles = tabContentStyles();
  const name = ariaLabel ?? tooltip;
  /** The words, then what the sign at the tab's end says, as the language lists them. */
  const withSign = (words: string) =>
    end === undefined
      ? words
      : new Intl.ListFormat(locale, { type: 'unit' }).format([
          words,
          end.label,
        ]);
  return (
    <AriaTab
      {...props}
      aria-label={name === undefined ? undefined : withSign(name)}
      className={(state) => tabStyles({ ...state, size, className })}
      // React Aria draws a list's tabs from its collection, apart from what is around them there, so
      // a tab's tooltip trigger goes around the element the tab draws. It is always there, and only
      // disabled without a tooltip, so a tab that gains or loses its text keeps its element, and the
      // focus on it.
      render={(elementProps, state) => (
        <TooltipTrigger isDisabled={tooltip === undefined}>
          <Focusable isDisabled={state.isDisabled}>
            {render ? (
              render(elementProps, state)
            ) : 'href' in elementProps ? (
              <a {...elementProps} />
            ) : (
              <div {...elementProps} />
            )}
          </Focusable>
          {/* None on a disabled tab: one disabled while its tooltip is open would keep it. */}
          {tooltip !== undefined && !state.isDisabled && (
            <Tooltip>{withSign(tooltip)}</Tooltip>
          )}
        </TooltipTrigger>
      )}
    >
      {end === undefined
        ? children
        : composeRenderProps(children, (content) => (
            <span className={styles.root()}>
              <span>
                {content}
                {name === undefined && (
                  <span className='sr-only'>, {end.label}</span>
                )}
              </span>
              <span aria-hidden className={styles.end()}>
                {end.content}
              </span>
            </span>
          ))}
    </AriaTab>
  );
};
