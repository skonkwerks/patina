import { describe, expect, it } from 'vitest';

import { toTimelineModel } from './model.js';
import {
  type Band,
  firstPlace,
  type Mark,
  placeAfterKey,
  rowBand,
  stopsOf,
  stopUnder,
} from './stops.js';
import type { TimelineChartSpan } from './types.js';

const range = { from: 0, to: 100 };
const tick = (at: number, tickIndex = at): Mark => ({
  kind: 'tick',
  key: `t${String(tickIndex)}`,
  at,
  tick: { at },
  tickIndex,
});

const bandOf = (data: TimelineChartSpan): Band => {
  const [row] = toTimelineModel({
    series: [{ type: 'span', name: 'Runs', data: [data] }],
    rowOrder: 'series',
    now: 100,
    target: undefined,
  }).rows;
  if (row === undefined) {
    throw new Error('No row.');
  }
  return rowBand(row, range, 1);
};
const span = (id: string, start: number, ...ticks: number[]) =>
  bandOf({
    id,
    name: id,
    start,
    end: start + 20,
    ticks: ticks.map((at) => ({ at })),
  });

describe('stopsOf', () => {
  it('cuts a crowd at 4 pixels from each first mark, and never chains it', () => {
    expect(
      stopsOf(
        [9, 6, 3, 0].map((at) => tick(at)),
        range,
        1,
      ).map(({ marks }) => marks.map(({ at }) => at)),
    ).toEqual([
      [0, 3],
      [6, 9],
    ]);
  });

  it('keeps marks at one time together, and leaves out those out of range or unknown', () => {
    const stops = stopsOf(
      [tick(5, 1), tick(5, 2), tick(101), tick(-1), tick(Number.NaN)],
      range,
      1000,
    );
    expect(stops).toHaveLength(1);
    expect(stops[0]).toMatchObject({ key: 't1', at: 5 });
    expect(stops[0]?.marks).toHaveLength(2);
  });
});

describe('rowBand', () => {
  it('places a bar at its start, before a step at the same time', () => {
    const kinds = ({ stops }: Band) => stops.map(({ kind }) => kind);
    expect(kinds(span('a', 10, 10, 20))).toEqual(['span', 'tick', 'tick']);
    // Cut at the range's start, it stands there, and keeps its own time.
    const cut = span('b', -10, 5);
    expect(cut.stops[0]).toMatchObject({ kind: 'span', at: -10, place: 0 });
  });
});

describe('stopUnder', () => {
  const at = (time: number) => time;

  it('finds a step within 4 pixels, and otherwise the bar', () => {
    const band = span('a', 10, 20, 26);
    expect(stopUnder(band, 16, at)).toBe(1);
    expect(stopUnder(band, 15.9, at)).toBe(0);
    expect(stopUnder(band, 90, at)).toBe(0);
    // The earlier of two alike.
    expect(stopUnder(band, 23, at)).toBe(1);
  });

  it('finds the nearest event, however far', () => {
    const track: Band = {
      row: undefined,
      stops: stopsOf([tick(10), tick(80)], range, 1),
    };
    expect(stopUnder(track, 44, at)).toBe(0);
    expect(stopUnder(track, 46, at)).toBe(1);
  });
});

describe('placeAfterKey', () => {
  const track: Band = {
    row: undefined,
    stops: stopsOf([tick(5), tick(50)], range, 1),
  };
  const bands = [track, span('a', 10, 20, 26), span('b', 45)];
  const press = (
    band: number,
    stop: number,
    key: string,
    more?: Readonly<{ ctrlKey?: boolean; metaKey?: boolean }>,
    isRightToLeft = false,
  ) => {
    const place = placeAfterKey(
      bands,
      { band, stop },
      { key, ctrlKey: false, metaKey: false, ...more },
      isRightToLeft,
    );
    return place && [place.band, place.stop];
  };

  it('moves between rows by their bars, and to the events by time', () => {
    expect(press(1, 2, 'ArrowDown')).toEqual([2, 0]);
    expect(press(2, 0, 'ArrowDown')).toEqual([2, 0]);
    expect(press(1, 2, 'ArrowUp')).toEqual([0, 0]);
    expect(press(2, 0, 'PageUp')).toEqual([1, 0]);
  });

  it('moves along a row as time runs, stopping at its ends', () => {
    expect(press(1, 0, 'ArrowRight')).toEqual([1, 1]);
    expect(press(1, 0, 'ArrowRight', undefined, true)).toEqual([1, 0]);
    expect(press(1, 2, 'ArrowRight')).toEqual([1, 2]);
    expect(press(1, 0, 'End')).toEqual([1, 2]);
  });

  it('goes to the ends of the plot, and leaves other keys alone', () => {
    expect(press(2, 0, 'Home', { ctrlKey: true })).toEqual([0, 0]);
    expect(press(0, 1, 'End', { ctrlKey: true })).toEqual([2, 0]);
    expect(press(0, 1, 'ArrowDown', { metaKey: true })).toEqual([2, 0]);
    expect(press(0, 1, 'a')).toBeUndefined();
  });

  it('passes over an events row with nothing in view', () => {
    const empty: Band = { row: undefined, stops: [] };
    expect(
      placeAfterKey(
        [empty, span('a', 10)],
        { band: 1, stop: 0 },
        { key: 'ArrowUp', ctrlKey: false, metaKey: false },
        false,
      ),
    ).toEqual({ band: 1, stop: 0 });
  });
});

describe('firstPlace', () => {
  it('starts on the selected row, the row that started last, or the last event', () => {
    const track: Band = {
      row: undefined,
      stops: stopsOf([tick(5), tick(50)], range, 1),
    };
    const bands = [track, span('a', 60), span('b', 10)];
    expect(firstPlace(bands, 'b')).toEqual({ band: 2, stop: 0 });
    expect(firstPlace(bands, undefined)).toEqual({ band: 1, stop: 0 });
    expect(firstPlace([track], undefined)).toEqual({ band: 0, stop: 1 });
    expect(firstPlace([], undefined)).toBeUndefined();
  });
});
