'use client';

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

/**
 * An indicator at the end of a `Tab`.
 */
export type TabEnd = Readonly<{
  /** The visible content, such as an icon or a number. It must not be interactive. */
  content: ReactNode;
  /** The meaning of the indicator, announced after the name of the tab. */
  label: string;
}>;

export type TabProps = Omit<AriaTabProps, 'className'> & {
  /**
   * The name of a tab that displays only an icon. It is the accessible name and is displayed in a
   * tooltip.
   */
  tooltip?: string;
  /** An indicator at the end of the tab, such as a number. */
  end?: TabEnd;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A tab that displays the `TabPanel` with the same `id`.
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
