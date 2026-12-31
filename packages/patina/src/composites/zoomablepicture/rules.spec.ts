import { describe, expect, it } from 'vitest';

import {
  anchoredScroll,
  centerAt,
  centeredOffset,
  clampScale,
  fitScale,
  isActualSize,
  isFitted,
  MAX_SCALE,
  scrollFor,
  wantsFullSize,
  zoomedCenter,
  zoomedIn,
  zoomedOut,
  zoomSteps,
} from './rules.js';

describe('fitScale', () => {
  it('fits the picture whole in its room', () => {
    expect(
      fitScale({ width: 800, height: 600 }, { width: 4000, height: 2000 }),
    ).toBe(0.2);
    expect(
      fitScale({ width: 800, height: 600 }, { width: 1000, height: 3000 }),
    ).toBe(0.2);
  });
  it('never enlarges a picture past its own size', () => {
    expect(
      fitScale({ width: 800, height: 600 }, { width: 400, height: 300 }),
    ).toBe(1);
  });
  it('is the actual size in a room with a width and no height', () => {
    expect(
      fitScale({ width: 480, height: 0 }, { width: 1600, height: 1200 }),
    ).toBe(1);
  });
  it('is the actual size while the room is not measured', () => {
    expect(fitScale({ width: 0, height: 0 }, { width: 400, height: 300 })).toBe(
      1,
    );
  });
});

describe('zoomSteps', () => {
  it('steps from the fitted scale through the actual size to the largest', () => {
    const steps = zoomSteps(0.2);
    expect(steps[0]).toBe(0.2);
    expect(steps).toContain(1);
    expect(steps.at(-1)).toBe(MAX_SCALE);
    for (let i = 1; i < steps.length; i += 1) {
      expect(steps[i]).toBeGreaterThan(steps[i - 1] ?? 0);
    }
  });
  it('ends for a fitted scale of 0 or less, from the actual size', () => {
    expect(zoomSteps(0)[0]).toBe(1);
    expect(zoomSteps(-1).at(-1)).toBe(MAX_SCALE);
  });
  it('holds the actual size once for a picture that fits at it', () => {
    expect(zoomSteps(1).filter((step) => step === 1)).toHaveLength(1);
  });
});

describe('zoomedIn and zoomedOut', () => {
  it('go one step at a time and stop at the ends', () => {
    expect(zoomedIn(0.2, 0.2)).toBeCloseTo(0.3);
    expect(zoomedOut(0.3, 0.2)).toBe(0.2);
    expect(zoomedOut(0.2, 0.2)).toBe(0.2);
    expect(zoomedIn(MAX_SCALE, 0.2)).toBe(MAX_SCALE);
  });
  it('land on the actual size on the way', () => {
    let scale = 0.2;
    const seen: number[] = [];
    while (scale < MAX_SCALE) {
      scale = zoomedIn(scale, 0.2);
      seen.push(scale);
    }
    expect(seen).toContain(1);
  });
  it('step from a scale between steps to the next one', () => {
    expect(zoomedIn(0.95, 0.2)).toBe(1);
    expect(zoomedOut(1.1, 0.2)).toBe(1);
  });
});

describe('clampScale and isFitted', () => {
  it('keep a wheel or a pinch between the fitted and the largest scale', () => {
    expect(clampScale(0.1, 0.2)).toBe(0.2);
    expect(clampScale(9, 0.2)).toBe(MAX_SCALE);
    expect(isFitted(0.2, 0.2)).toBe(true);
    expect(isFitted(0.25, 0.2)).toBe(false);
  });
});

describe('isActualSize', () => {
  it('holds the actual size within the steps tolerance', () => {
    expect(isActualSize(1)).toBe(true);
    expect(isActualSize(1.0005)).toBe(true);
    expect(isActualSize(1.5)).toBe(false);
  });
});

describe('anchoredScroll', () => {
  it('keeps the point under the anchor where it was', () => {
    // A picture 1000 wide at 0.5 (500) in a room 500 wide, unscrolled; doubled to 1000 wide.
    const scroll = anchoredScroll({
      scroll: 0,
      anchor: 100,
      offsetBefore: 0,
      offsetAfter: 0,
      scaleBefore: 0.5,
      scaleAfter: 1,
    });
    expect(scroll).toBe(100);
  });
  it('counts the margin of a centered picture, and never scrolls before the start', () => {
    // 200 wide in a room 500 wide stands 150 in; the room's middle, 250, is the picture's 50 of
    // 100.
    expect(
      anchoredScroll({
        scroll: 0,
        anchor: 250,
        offsetBefore: 150,
        offsetAfter: 0,
        scaleBefore: 0.2,
        scaleAfter: 1,
      }),
    ).toBe(250);
    expect(
      anchoredScroll({
        scroll: 0,
        anchor: 10,
        offsetBefore: 150,
        offsetAfter: 0,
        scaleBefore: 0.2,
        scaleAfter: 1,
      }),
    ).toBe(0);
  });
  it('centers a picture smaller than its room', () => {
    expect(centeredOffset(500, 200)).toBe(150);
    expect(centeredOffset(500, 800)).toBe(0);
  });
});

describe('centerAt and scrollFor', () => {
  it("give the point at the room's middle as a share of the picture, and back", () => {
    // 1000 long in a room 400 long, scrolled 100: the room's middle is the picture's 300.
    expect(centerAt(100, 400, 1000)).toBe(0.3);
    expect(scrollFor(0.3, 400, 1000)).toBeCloseTo(100, 9);
    // The same share is the same point in another room and at another length.
    expect(scrollFor(0.3, 200, 2000)).toBeCloseTo(500, 9);
  });
  it('keep a room to the scroll it can have', () => {
    expect(scrollFor(0, 400, 1000)).toBe(0);
    expect(scrollFor(1, 400, 1000)).toBe(600);
    // Past the end, the room's middle is as near the end as the picture reaches.
    expect(centerAt(900, 400, 1000)).toBe(0.8);
    expect(centerAt(-50, 400, 1000)).toBe(0.2);
  });
  it('hold a centered picture at its middle', () => {
    expect(centerAt(0, 500, 200)).toBe(0.5);
    expect(scrollFor(0.9, 500, 200)).toBe(0);
    expect(centerAt(0, 500, 0)).toBe(0.5);
  });
});

describe('zoomedCenter', () => {
  const axis = { center: 0.5, offset: 0.1, room: 400, anchor: undefined };
  it('keeps the center of a zoom from the controls', () => {
    expect(
      zoomedCenter({ ...axis, lengthBefore: 1000, lengthAfter: 2000 }),
    ).toBe(0.5);
  });
  it('keeps the point under the pointer, for a picture with an offset', () => {
    // At 300 in the room, 100 past its middle: 0.6 + 0.1 of the picture before, and after.
    const center = zoomedCenter({
      ...axis,
      anchor: 300,
      lengthBefore: 1000,
      lengthAfter: 2000,
    });
    expect(center + 0.1 + 100 / 2000).toBeCloseTo(0.7, 9);
    // Zoomed out again at the same place, the center is back.
    expect(
      zoomedCenter({
        ...axis,
        center,
        anchor: 300,
        lengthBefore: 2000,
        lengthAfter: 1000,
      }),
    ).toBeCloseTo(0.5, 9);
  });
});

describe('wantsFullSize', () => {
  it('wants the larger picture once the fitted one has too few pixels for the scale', () => {
    expect(wantsFullSize(0.2, 4000, 1000)).toBe(false);
    expect(wantsFullSize(0.25, 4000, 1000)).toBe(false);
    expect(wantsFullSize(0.3, 4000, 1000)).toBe(true);
    expect(wantsFullSize(1, 4000, undefined)).toBe(false);
  });
});
