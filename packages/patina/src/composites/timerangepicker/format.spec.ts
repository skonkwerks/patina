import { describe, expect, it } from 'vitest';

import {
  absoluteText,
  durationText,
  relativeText,
  unitText,
} from './format.js';

const rangeText = (start: string, end: string) => `${start} to ${end}`;

describe('durationText and unitText', () => {
  it('words a number of units as the locale does', () => {
    expect(durationText(7, 'day', 'en-US')).toBe('7 days');
    expect(durationText(1, 'hour', 'en-US')).toBe('1 hour');
    expect(unitText('day', 7, 'en-US')).toBe('days');
    expect(unitText('day', 1, 'en-US')).toBe('day');
  });
});

describe('relativeText', () => {
  it('puts the duration in the app’s words', () => {
    expect(
      relativeText({ amount: 7, unit: 'day' }, 'en-US', (d) => `Last ${d}`),
    ).toBe('Last 7 days');
  });
});

describe('absoluteText', () => {
  it('writes calendar dates as dates, keeping their day', () => {
    expect(
      absoluteText(
        { type: 'absolute', startDate: '2026-12-01', endDate: '2026-12-07' },
        'en-US',
        'Pacific/Kiritimati',
        rangeText,
      ),
    ).toMatch(/^Dec 1\s*–\s*7, 2026$/u);
  });

  it('writes instants in the zone, named', () => {
    expect(
      absoluteText(
        {
          type: 'absolute',
          startDate: '2026-12-01T05:00:00.000Z',
          endDate: '2026-12-01T11:00:00.000Z',
        },
        'en-US',
        'America/New_York',
        rangeText,
      ),
    ).toMatch(/^Dec 1, 2026, 12:00\s*–\s*6:00\sAM EST$/u);
  });

  it('shows a string that is not an ISO date as it is', () => {
    expect(
      absoluteText(
        { type: 'absolute', startDate: 'yesterday', endDate: 'today' },
        'en-US',
        'UTC',
        rangeText,
      ),
    ).toBe('yesterday to today');
  });
});
