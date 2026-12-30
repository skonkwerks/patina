import { describe, expect, it } from 'vitest';

import { englishMessages } from '../../internal/messages.js';
import { toSegments } from './model.js';
import { shareWriter } from './share.js';

/** Each value's percentage, with every one of them shown. */
const written = (...values: (number | null)[]) => {
  const { segments } = toSegments(
    values.map((y, index) => ({ name: String(index), y })),
  );
  const write = shareWriter(segments, 'en-US', englishMessages.pieChart);
  return segments.map(write);
};

describe('shareWriter', () => {
  it('has no decimals from 10% up to 99%, and one on either side', () => {
    expect(written(119, 25)).toEqual(['83%', '17%']);
    expect(written(100, 900)).toEqual(['10%', '90%']);
    expect(written(99, 901)).toEqual(['9.9%', '90%']);
    expect(written(990, 10)).toEqual(['99.0%', '1.0%']);
    expect(written(989, 11)).toEqual(['99%', '1.1%']);
  });

  it('chooses the form by the share, not by how it rounds', () => {
    expect(written(9_996, 90_004)).toEqual(['10.0%', '90%']);
  });

  it('never writes a small share as nothing, nor one of several as the whole', () => {
    expect(written(1, 1_000_000)).toEqual(['<0.1%', '>99.9%']);
    expect(written(1, 999)).toEqual(['0.1%', '99.9%']);
    expect(written(1, 1e20)).toEqual(['<0.1%', '>99.9%']);
  });

  it('writes the only slice as the whole, a zero as none, and no data not at all', () => {
    expect(written(5, 0, null)).toEqual(['100%', '0%', undefined]);
  });
});
