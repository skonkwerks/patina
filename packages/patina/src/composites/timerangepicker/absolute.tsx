import { toCalendarDate, toCalendarDateTime } from '@internationalized/date';

import { CalendarLayerContext } from '../../aria/calendar/context.js';
import { DateField } from '../../aria/datefield/index.js';
import { RangeCalendar } from '../../aria/rangecalendar/index.js';
import type { Messages } from '../../internal/messages.js';
import { endAt, isReversed, type PendingRange, withDays } from './pending.js';
import type { timeRangePickerStyles } from './styles.js';

type AbsoluteRangeProps = Readonly<{
  pending: PendingRange;
  isDateOnly: boolean;
  /** The zone the times are in, by its name in the locale; unset for dates alone. */
  zoneName: string | undefined;
  words: Messages['timeRange'];
  onChange: (pending: PendingRange) => void;
  styles: ReturnType<typeof timeRangePickerStyles>;
}>;

/**
 * The absolute range: a calendar to pick its days, and its start and end to type, with their times
 * unless it takes dates alone, and the zone the times are in under them. Picking days keeps the
 * times already set. Both are required, and the end is judged against the start.
 */
const C = ({
  pending,
  isDateOnly,
  zoneName,
  words,
  onChange,
  styles,
}: AbsoluteRangeProps) => {
  const { start, end } = pending;
  const granularity = isDateOnly ? 'day' : 'minute';
  return (
    <div className={styles.pane()}>
      <CalendarLayerContext value='overlay'>
        <RangeCalendar
          aria-label={words.absoluteLabel}
          value={
            start !== null && end !== null
              ? { start: toCalendarDate(start), end: toCalendarDate(end) }
              : null
          }
          onChange={(days) =>
            onChange(
              withDays(pending, {
                start: toCalendarDate(days.start),
                end: toCalendarDate(days.end),
              }),
            )
          }
        />
      </CalendarLayerContext>
      <div className={styles.dates()}>
        <DateField
          label={words.startLabel}
          isRequired
          granularity={granularity}
          value={start}
          onChange={(date) =>
            onChange({
              ...pending,
              start: date === null ? null : toCalendarDateTime(date),
            })
          }
        />
        <DateField
          label={words.endLabel}
          isRequired
          validate={(date) =>
            isReversed(start, endAt(toCalendarDateTime(date)), isDateOnly)
              ? words.reversedErrorText
              : null
          }
          validationDependencies={[start]}
          granularity={granularity}
          value={end}
          onChange={(date) =>
            onChange({
              ...pending,
              end: date === null ? null : endAt(toCalendarDateTime(date)),
            })
          }
        />
        {zoneName !== undefined && (
          <p className={styles.zone()}>{words.zoneText(zoneName)}</p>
        )}
      </div>
    </div>
  );
};

C.displayName = 'TimeRangePickerAbsoluteRange';
export default C;
