import { describe, expect, it } from 'vitest';

import { segmentPropsOf, toSegments, totalOf } from './model.js';

describe('toSegments', () => {
  it('gives the palette in order to the segments without a color', () => {
    const { segments } = toSegments([
      { name: 'A', y: 1 },
      { name: 'B', y: 1, color: 'red' },
      { name: 'C', y: 1 },
    ]);
    expect(segments.map((segment) => segment.color)).toEqual([
      'var(--patina-clr-chart-1)',
      'red',
      'var(--patina-clr-chart-2)',
    ]);
  });

  it('does not use a palette color twice, and says so past the last', () => {
    const { segments, warnings } = toSegments(
      Array.from({ length: 9 }, (_, index) => ({ name: String(index), y: 1 })),
    );
    expect(segments[8]?.color).toBe('currentColor');
    expect(warnings).toEqual([expect.stringContaining('9 segments')]);
  });

  it('keeps two segments with one id, each with its own key, and names them', () => {
    const { segments, warnings } = toSegments([
      { name: 'Other', y: 1 },
      { name: 'Rest', id: 'Other', y: 2 },
    ]);
    expect(segments.map((segment) => segment.id)).toEqual(['Other', 'Other']);
    expect(new Set(segments.map((segment) => segment.key)).size).toBe(2);
    expect(warnings).toEqual([expect.stringContaining('"Other"')]);
  });

  it('counts only what has a slice, and takes a value that is no number as none', () => {
    const { segments } = toSegments([
      { name: 'A', y: 3 },
      { name: 'B', y: null },
      { name: 'C', y: Number.NaN },
      { name: 'D', y: 0 },
    ]);
    expect(totalOf(segments)).toBe(3);
    expect(segments[2]?.value).toBeNull();
  });
});

describe('segmentPropsOf', () => {
  it('has a segment’s id only where the app gave one', () => {
    const { segments } = toSegments([
      { name: 'A', y: 3 },
      { name: 'B', id: 'b', y: 1 },
    ]);
    expect(segments.map((segment) => segmentPropsOf(segment, 4))).toEqual([
      { segmentName: 'A', segmentValue: 3, totalValue: 4 },
      { segmentId: 'b', segmentName: 'B', segmentValue: 1, totalValue: 4 },
    ]);
  });
});
