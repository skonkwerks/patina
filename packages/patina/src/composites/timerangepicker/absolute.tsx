import {
  type CalendarDate,
  Time,
  toCalendarDate,
  today,
  toTime,
} from '@internationalized/date';
import { useState } from 'react';

import { CalendarLayerContext } from '../../aria/calendar/context.js';
import { DateField } from '../../aria/datefield/index.js';
import { RangeCalendar } from '../../aria/rangecalendar/index.js';
import { TimeField } from '../../aria/timefield/index.js';
import type { Messages } from '../../internal/messages.js';
import { useIsNarrow } from '../../internal/phone.js';
import {
  endTimeAt,
  isDateReversed,
  isTimeReversed,
  type PendingRange,
} from './pending.js';
import type { timeRangePickerStyles } from './styles.js';

/** The first year of four digits: a year still being typed is below it. */
const FULL_YEAR = 1000;

type AbsoluteRangeProps = Readonly<{
  pending: PendingRange;
  isDateOnly: boolean;
  timeZone: string;
  /** The zone the times are in, by its name in the locale; unset for dates alone. */
  zoneName: string | undefined;
  words: Messages['timeRange'];
  onChange: (pending: PendingRange) => void;
  styles: ReturnType<typeof timeRangePickerStyles>;
}>;

/**
 * The absolute range: a calendar to pick its days, two months of it where the window has room, and
 * under it the start and the end to type, each a date and, unless the picker takes dates alone, a
 * time, with the zone the times are in. Picking or typing a day leaves the times as they are. Every
 * field is required, and the end is judged against the start.
 */
const C = ({
  pending,
  isDateOnly,
  timeZone,
  zoneName,
  words,
  onChange,
  styles,
}: AbsoluteRangeProps) => {
  const { startDate, startTime, endDate, endTime } = pending;
  const isNarrow = useIsNarrow();
  // The day the calendar keeps in view. It opens on the range's end, or today, in the last month it
  // shows, so the days before it are in view too; it then follows the day moved to or typed.
  const [shownDate, setShownDate] = useState(() => endDate ?? today(timeZone));
  const show = (date: CalendarDate | null) => {
    if (date !== null && date.year >= FULL_YEAR) {
      setShownDate(date);
    }
  };
  return (
    <div className={styles.pane()}>
      <CalendarLayerContext value='overlay'>
        <RangeCalendar
          aria-label={words.absoluteLabel}
          visibleDuration={{ months: isNarrow ? 1 : 2 }}
          selectionAlignment='end'
          focusedValue={shownDate}
          onFocusChange={(date) => setShownDate(toCalendarDate(date))}
          value={
            startDate !== null && endDate !== null
              ? { start: startDate, end: endDate }
              : null
          }
          onChange={(days) =>
            onChange({
              ...pending,
              startDate: toCalendarDate(days.start),
              endDate: toCalendarDate(days.end),
            })
          }
          className={styles.calendar()}
        />
      </CalendarLayerContext>
      <div className={styles.dates({ hasTimes: !isDateOnly })}>
        <DateField
          label={words.startDateLabel}
          isRequired
          value={startDate}
          onChange={(date) => {
            show(date);
            onChange({ ...pending, startDate: date });
          }}
        />
        {!isDateOnly && (
          <TimeField
            label={words.startTimeLabel}
            isRequired
            value={startTime}
            onChange={(time) => onChange({ ...pending, startTime: time })}
          />
        )}
        <DateField
          label={words.endDateLabel}
          isRequired
          validate={(date) =>
            isDateReversed(pending, toCalendarDate(date))
              ? words.reversedErrorText
              : null
          }
          validationDependencies={[startDate]}
          value={endDate}
          onChange={(date) => {
            show(date);
            onChange({ ...pending, endDate: date });
          }}
        />
        {!isDateOnly && (
          <TimeField
            label={words.endTimeLabel}
            isRequired
            validate={(time) =>
              isTimeReversed(
                pending,
                time instanceof Time ? time : toTime(time),
                timeZone,
              )
                ? words.reversedErrorText
                : null
            }
            validationDependencies={[startDate, startTime, endDate]}
            value={endTime}
            onChange={(time) =>
              onChange({ ...pending, endTime: time && endTimeAt(time) })
            }
          />
        )}
      </div>
      {zoneName !== undefined && (
        <p className={styles.zone()}>{words.zoneText(zoneName)}</p>
      )}
    </div>
  );
};

C.displayName = 'TimeRangePickerAbsoluteRange';
export default C;
