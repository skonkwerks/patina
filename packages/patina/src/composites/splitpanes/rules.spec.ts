import { describe, expect, it } from 'vitest';

import { type MeasuredPane, moveDivider, pixelsOf, sizeLike } from './rules.js';

const pane = (
  size: number,
  { min = 80, max = Infinity, ...rest }: Partial<MeasuredPane> = {},
): MeasuredPane => ({
  size,
  min,
  max,
  isCollapsible: false,
  isCollapsed: false,
  ...rest,
});

const collapsed = (min = 80) =>
  pane(0, { min, isCollapsible: true, isCollapsed: true });

describe('moveDivider', () => {
  it('resizes the two panes beside the divider, within the limits of both', () => {
    const panes = [pane(300, { min: 100, max: 400 }), pane(700), pane(200)];
    expect(moveDivider(panes, 1, 350)?.sizes).toEqual([350, 650, 200]);
    expect(moveDivider(panes, 1, 20)?.sizes).toEqual([100, 900, 200]);
    expect(moveDivider(panes, 1, 900)?.sizes).toEqual([400, 600, 200]);
    expect(moveDivider(panes, 2, 850)?.sizes).toEqual([300, 820, 80]);
    const capped = [pane(400), pane(600, { max: 700 })];
    expect(moveDivider(capped, 1, 100)?.sizes).toEqual([300, 700]);
  });

  it('collapses a pane at half its minimum size', () => {
    const collapsible = pane(300, { min: 200, isCollapsible: true });
    expect(moveDivider([collapsible, pane(700)], 1, 101)).toEqual({
      sizes: [200, 800],
    });
    expect(moveDivider([collapsible, pane(700)], 1, 99)).toEqual({
      sizes: [200, 800],
      change: { index: 0, isCollapsed: true },
    });
    expect(moveDivider([pane(700), collapsible], 1, 901)).toEqual({
      sizes: [800, 200],
      change: { index: 1, isCollapsed: true },
    });
    const withoutMinimum = pane(300, { min: 0, isCollapsible: true });
    expect(moveDivider([withoutMinimum, pane(700)], 1, 0)?.change).toEqual({
      index: 0,
      isCollapsed: true,
    });
  });

  it('expands a collapsed pane, with room from the nearest panes that have it', () => {
    expect(moveDivider([collapsed(), pane(100), pane(900)], 1, 240)).toEqual({
      sizes: [240, 80, 680],
      change: { index: 0, isCollapsed: false },
    });
    expect(moveDivider([pane(900), pane(100), collapsed()], 2, -140)).toEqual({
      sizes: [680, 80, 240],
      change: { index: 2, isCollapsed: false },
    });
    expect(
      moveDivider([collapsed(), collapsed(), pane(1000)], 1, 50)?.sizes,
    ).toEqual([80, 0, 920]);
  });

  it('moves nothing without the room', () => {
    expect(moveDivider([collapsed(), pane(1000)], 1, 30)).toBeNull();
    expect(moveDivider([collapsed(), pane(100)], 1, 90)).toBeNull();
    expect(
      moveDivider([pane(250, { min: 300 }), pane(250, { min: 300 })], 1, 200),
    ).toBeNull();
  });
});

describe('the unit of a size', () => {
  it('is read in pixels and kept', () => {
    expect(pixelsOf('25%', 800)).toBe(200);
    expect(pixelsOf(240, 800)).toBe(240);
    expect(sizeLike('10%', 200, 600)).toBe('33.33%');
    expect(sizeLike(10, 200.4, 600)).toBe(200);
  });
});
