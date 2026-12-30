import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import {
  type RelativeTimeOption,
  type TimeRange,
  TimeRangePicker,
  type TimeRangePickerProps,
} from './index.js';

const OPTIONS: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
  { type: 'relative', key: '30d', amount: 30, unit: 'day' },
];

/** The picker's props but its value, for each way it is named. */
type PickerArgs<Props = TimeRangePickerProps> = Props extends unknown
  ? Omit<Props, 'value' | 'onChange'>
  : never;

/** The picker with its value held, and written out as the page would send it. */
const PickerWithValue = ({
  initial = null,
  ...props
}: PickerArgs & { initial?: TimeRange | null }) => {
  const [value, setValue] = useState<TimeRange | null>(initial);
  return (
    <div className='flex w-80 flex-col gap-2'>
      <TimeRangePicker {...props} value={value} onChange={setValue} />
      <p role='status' className='text-surface-foreground-muted text-xs'>
        {JSON.stringify(value)}
      </p>
    </div>
  );
};

const meta = {
  title: 'Composites/TimeRangePicker',
  component: PickerWithValue,
  // A fixed zone, so what a story types is the same wherever it runs.
  args: {
    'aria-label': 'Time range',
    relativeOptions: OPTIONS,
    timeZone: 'UTC',
  },
} satisfies Meta<typeof PickerWithValue>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The segments of the date field a label names, in the open picker. */
const segmentsOf = (body: HTMLElement, name: string) =>
  within(within(body).getByRole('group', { name })).getAllByRole('spinbutton');

/** One segment of the field a label names: 0 the month, or the hour. */
const segmentOf = (body: HTMLElement, name: string, index: number) => {
  const segment = segmentsOf(body, name)[index];
  if (segment === undefined) {
    throw new Error(`The ${name} field has no segment ${String(index)}.`);
  }
  return segment;
};

/**
 * A relative range by name: the trigger opens the choice, Apply makes it the value and closes it,
 * and the trigger then says the range, and is named by it after the picker's name.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /^Time range/ });
    await expect(trigger).toHaveTextContent('Choose a time range');
    await userEvent.click(trigger);
    await expect(
      page.getByRole('radiogroup', { name: 'Range type' }),
    ).toBeVisible();
    await userEvent.click(page.getByRole('radio', { name: 'Last 7 days' }));
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({ type: 'relative', key: '7d', amount: 7, unit: 'day' }),
    );
    await expect(page.queryByRole('dialog')).toBeNull();
    await expect(
      canvas.getByRole('button', { name: 'Time range Last 7 days' }),
    ).toBe(trigger);
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * A custom range: its amount must be a whole number of 1 or more. The reason stands under the
 * number, which takes the focus, and goes as the fix is typed, so Apply is pressed where it stands.
 */
export const CustomRange: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await userEvent.click(page.getByRole('radio', { name: 'Custom range' }));
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    const reason = 'Enter a whole number, 1 or more.';
    const amount = page.getByRole('textbox', { name: 'Duration' });
    await expect(amount).toHaveFocus();
    await expect(amount).toHaveAccessibleDescription(reason);

    await userEvent.keyboard('3');
    await expect(page.queryByText(reason)).toBeNull();
    await expect(amount).toHaveFocus();
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({ type: 'relative', amount: 3, unit: 'day' }),
    );
    await expect(
      canvas.getByRole('button', { name: 'Time range Last 3 days' }),
    ).toBeVisible();
  },
};

/** The unit is chosen from a list, and Enter in the number applies the range. */
export const CustomRangeWithEnter: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await userEvent.click(page.getByRole('radio', { name: 'Custom range' }));
    await userEvent.click(page.getByRole('button', { name: /Unit of time/ }));
    await userEvent.click(page.getByRole('option', { name: 'hours' }));
    await waitFor(() => expect(page.queryByRole('listbox')).toBeNull());
    await userEvent.type(
      page.getByRole('textbox', { name: 'Duration' }),
      '5{Enter}',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({ type: 'relative', amount: 5, unit: 'hour' }),
    );
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
  },
};

/**
 * An absolute range, typed: a start after its end is not taken, and the range is written in UTC.
 * The zone the times are in is named under them.
 */
export const AbsoluteRange: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await userEvent.click(page.getByRole('radio', { name: 'Absolute range' }));
    await expect(
      page.getByText('Times in Coordinated Universal Time'),
    ).toBeVisible();

    // Both are required: nothing is applied, and the focus moves to the first missing.
    const body = canvasElement.ownerDocument.body;
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(segmentOf(body, 'Start date', 0)).toHaveFocus();

    // The times start filled in: the first day's midnight, and the end of the last.
    await userEvent.keyboard('12012026');
    await expect(segmentOf(body, 'Start time', 2)).toHaveTextContent('AM');
    await userEvent.click(segmentOf(body, 'Start time', 0));
    await userEvent.keyboard('930a');
    await userEvent.click(segmentOf(body, 'End date', 0));
    await userEvent.keyboard('12012026');
    await expect(segmentOf(body, 'End time', 2)).toHaveTextContent('PM');
    await userEvent.click(segmentOf(body, 'End time', 0));
    await userEvent.keyboard('800a');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    const reversed = 'The start must come before the end.';
    await expect(page.getByText(reversed)).toBeVisible();
    await expect(segmentOf(body, 'End time', 0)).toHaveFocus();

    await userEvent.keyboard('5{ArrowRight}{ArrowRight}p');
    await expect(page.queryByText(reversed)).toBeNull();
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({
        type: 'absolute',
        startDate: '2026-12-01T09:30:00.000Z',
        endDate: '2026-12-01T17:00:00.000Z',
      }),
    );
  },
};

/**
 * In another zone, an absolute range's times are shown, typed and named on that zone's clock, and
 * still written in UTC: reopened and applied unchanged, the value stays as it was.
 */
export const InAnotherTimeZone: Story = {
  args: {
    timeZone: 'America/New_York',
    initial: {
      type: 'absolute',
      startDate: '2026-12-01T05:00:00.000Z',
      endDate: '2026-12-01T23:30:00.000Z',
    },
  },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /^Time range/ });
    await expect(trigger).toHaveTextContent(
      /Dec 1, 2026, 12:00\sAM\s*–\s*6:30\sPM EST/u,
    );
    await userEvent.click(trigger);
    await expect(
      page.getByRole('radio', { name: 'Absolute range' }),
    ).toBeChecked();
    await expect(
      page.getByText('Times in Eastern Standard Time'),
    ).toBeVisible();
    // Midnight in New York, where UTC would show 5 AM.
    const body = canvasElement.ownerDocument.body;
    await expect(segmentOf(body, 'Start time', 0)).toHaveAttribute(
      'aria-valuenow',
      '12',
    );
    await expect(segmentOf(body, 'Start time', 2)).toHaveTextContent('AM');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify(args.initial),
    );
  },
};

/**
 * With no zone given, the times are on the person's own clock, and they may choose UTC's: the times
 * change and the range does not. Cancel leaves the zone as it was, and Apply keeps it.
 */
export const LocalTimeOrUtc: Story = {
  args: {
    timeZone: undefined,
    initial: {
      type: 'absolute',
      startDate: '2026-12-02T05:00:00.000Z',
      endDate: '2026-12-04T17:30:00.000Z',
    },
  },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const page = within(canvasElement.ownerDocument.body);
    const body = canvasElement.ownerDocument.body;
    const trigger = canvas.getByRole('button', { name: /^Time range/ });
    const local = trigger.textContent;
    const localHour = new Date('2026-12-02T05:00:00.000Z').getHours() % 12;
    const chooseUtc = async () => {
      await userEvent.click(trigger);
      await expect(
        page.getByRole('radio', { name: 'Local time' }),
      ).toBeChecked();
      await expect(segmentOf(body, 'Start time', 0)).toHaveTextContent(
        String(localHour === 0 ? 12 : localHour),
      );
      await userEvent.click(page.getByRole('radio', { name: 'UTC' }));
      await expect(segmentOf(body, 'Start time', 0)).toHaveTextContent('5');
      await expect(
        page.getByText('Times in Coordinated Universal Time'),
      ).toBeVisible();
    };
    await chooseUtc();
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect(trigger).toHaveTextContent(local);

    await chooseUtc();
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(trigger).toHaveTextContent(/5:00\sAM.*5:30\sPM UTC$/u);
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify(args.initial),
    );
  },
};

/**
 * The calendar shows two months, the range's end in the second: its days are picked there, keeping
 * the times set, and a day typed out of view brings its month in.
 */
export const TwoMonths: Story = {
  args: {
    ranges: 'absolute',
    initial: {
      type: 'absolute',
      startDate: '2026-11-20T09:30:00.000Z',
      endDate: '2026-12-02T17:00:00.000Z',
    },
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const body = canvasElement.ownerDocument.body;
    const months = () =>
      page.getAllByRole('grid').map((grid) => grid.getAttribute('aria-label'));
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await expect(months()).toEqual([
      expect.stringContaining('November 2026'),
      expect.stringContaining('December 2026'),
    ]);
    await userEvent.click(
      page.getByRole('button', { name: /November 24, 2026/ }),
    );
    await userEvent.click(
      page.getByRole('button', { name: /December 9, 2026/ }),
    );
    await userEvent.click(segmentOf(body, 'End date', 0));
    await userEvent.keyboard('03');
    await userEvent.keyboard('092027');
    await expect(months()).toContainEqual(
      expect.stringContaining('March 2027'),
    );
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({
        type: 'absolute',
        startDate: '2026-11-24T09:30:00.000Z',
        endDate: '2027-03-09T17:00:00.000Z',
      }),
    );
  },
};

/** Dates alone: no times to type, no zone to name, and calendar dates written, the end included. */
export const DatesOnly: Story = {
  args: { ranges: 'absolute', isDateOnly: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await expect(
      page.queryByRole('radiogroup', { name: 'Range type' }),
    ).toBeNull();
    await expect(page.queryByText(/^Times in/)).toBeNull();
    const body = canvasElement.ownerDocument.body;
    await expect(page.queryByRole('group', { name: 'Start time' })).toBeNull();
    await userEvent.click(segmentOf(body, 'Start date', 0));
    await userEvent.keyboard('12012026');
    await userEvent.click(segmentOf(body, 'End date', 0));
    await userEvent.keyboard('12072026');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({
        type: 'absolute',
        startDate: '2026-12-01',
        endDate: '2026-12-07',
      }),
    );
    await expect(
      canvas.getByRole('button', { name: /^Time range/ }),
    ).toHaveTextContent(/^Dec 1\s*–\s*7, 2026$/u);
  },
};

/** Relative ranges alone: no choice of kind, and the options first. */
export const RelativeOnly: Story = {
  args: { ranges: 'relative' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await expect(
      page.queryByRole('radiogroup', { name: 'Range type' }),
    ).toBeNull();
    await expect(
      page.getByRole('radio', { name: 'Last 24 hours' }),
    ).toBeChecked();
    await expect(page.queryByRole('group', { name: 'Start date' })).toBeNull();
  },
};

/**
 * Cancel keeps the value, and the picker reopens on it; Clear leaves no range chosen, and the
 * trigger shows its placeholder again.
 */
export const CancelAndClear: Story = {
  args: { initial: { type: 'relative', key: '7d', amount: 7, unit: 'day' } },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /^Time range/ });
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole('radio', { name: 'Last 24 hours' }));
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify(args.initial),
    );
    await expect(trigger).toHaveTextContent('Last 7 days');

    await userEvent.click(trigger);
    await expect(
      page.getByRole('radio', { name: 'Last 7 days' }),
    ).toBeChecked();
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('null');
    await expect(trigger).toHaveTextContent('Choose a time range');
    await expect(canvas.queryByRole('button', { name: 'Clear' })).toBeNull();
    await expect(trigger).toHaveFocus();
  },
};

/** The app's own rule is checked on Apply, and its reason shown in the picker. */
export const AppRule: Story = {
  args: {
    validate: (range) =>
      range.type === 'relative' && range.unit === 'day' && range.amount > 7
        ? 'Choose 7 days or fewer.'
        : null,
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^Time range/ }));
    await userEvent.click(page.getByRole('radio', { name: 'Last 30 days' }));
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await expect(page.getByRole('alert')).toHaveTextContent(
      'Choose 7 days or fewer.',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('null');
  },
};

/** A visible label names the trigger and the popover; an error describes the trigger. */
export const WithLabelAndError: Story = {
  args: {
    'aria-label': undefined,
    label: 'Time range',
    errorMessage: 'Choose a range to see the charts.',
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', {
      name: 'Time range Choose a time range',
    });
    await expect(trigger).toHaveAccessibleDescription(
      'Choose a range to see the charts.',
    );
    await userEvent.click(trigger);
    await expect(
      page.getByRole('dialog', { name: 'Time range' }),
    ).toBeVisible();
  },
};
