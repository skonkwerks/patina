'use client';

import { use } from 'react';
import {
  Calendar as AriaCalendar,
  CalendarCell,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
  Text,
} from 'react-aria-components';
// React Aria exports the selection mode's type from the calendar's own entry point alone.
import type { CalendarSelectionMode } from 'react-aria-components/Calendar';

import { useHydrationKey } from '../../internal/hydration.js';
import { CalendarLayerContext } from './context.js';
import { CalendarMonth } from './month.js';
import { renderCalendarRoot } from './root.js';
import { calendarCellStyles, calendarStyles } from './styles.js';

export type CalendarProps<
  T extends DateValue,
  M extends CalendarSelectionMode = 'single',
> = Omit<AriaCalendarProps<T, M>, 'className' | 'children' | 'render'> & {
  /** The error displayed under the calendar. Setting it marks the selection as invalid. */
  errorMessage?: string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A calendar for selecting one or several dates.
 */
export const Calendar = <
  T extends DateValue,
  M extends CalendarSelectionMode = 'single',
>({
  errorMessage,
  className,
  ...rest
}: CalendarProps<T, M>) => {
  const layer = use(CalendarLayerContext);
  const hydrationKey = useHydrationKey();
  const monthCount = rest.visibleDuration?.months ?? 1;
  return (
    <AriaCalendar
      key={hydrationKey}
      {...rest}
      // Set only for a caller's error, so a date picker's own invalid state still reaches it.
      isInvalid={errorMessage === undefined ? rest.isInvalid : true}
      className={calendarStyles({ layer }).root({ className })}
      render={renderCalendarRoot}
    >
      {({ isDisabled }) => {
        const styles = calendarStyles({ layer, isDisabled });
        return (
          <>
            <div className={styles.months()}>
              {Array.from({ length: monthCount }, (_, offset) => (
                <CalendarMonth
                  key={offset}
                  offset={offset}
                  monthCount={monthCount}
                  styles={styles}
                >
                  {(date) => (
                    <CalendarCell
                      date={date}
                      className={(renderProps) =>
                        calendarCellStyles({ ...renderProps, layer })
                      }
                    />
                  )}
                </CalendarMonth>
              ))}
            </div>
            {errorMessage !== undefined && (
              <Text slot='errorMessage' className={styles.error()}>
                {errorMessage}
              </Text>
            )}
          </>
        );
      }}
    </AriaCalendar>
  );
};
