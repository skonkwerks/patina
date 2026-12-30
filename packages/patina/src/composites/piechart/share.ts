import type { Messages } from '../../internal/messages.js';
import { hasSlice, type SegmentModel, totalOf } from './model.js';

/** The shares, of 1, between which a percentage has no decimals. */
const WHOLE_FROM = 0.1;
const WHOLE_TO = 0.99;
/** The least and the most a share of several is written as. */
const LEAST = 0.001;
const MOST = 0.999;

/**
 * Writes each segment's share of the segments shown as a percentage in the locale, the form chosen
 * by the share itself, not by how it rounds: no decimals from 10% up to 99%, one on either side. A
 * small share is never written as nothing ("<0.1%"), and a share of several never as the whole
 * (">99.9%"). A segment with no value has none.
 */
export const shareWriter = (
  shown: readonly SegmentModel[],
  locale: string,
  words: Pick<Messages['pieChart'], 'lessThanText' | 'moreThanText'>,
) => {
  const format = (decimals: number) => {
    const percent = new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return (share: number) => percent.format(share);
  };
  const [whole, fine] = [format(0), format(1)];
  const total = totalOf(shown);
  const sliceCount = shown.filter(hasSlice).length;
  return (segment: SegmentModel): string | undefined => {
    if (segment.value === null || segment.value < 0) {
      return undefined;
    }
    if (segment.value === 0) {
      return whole(0);
    }
    if (sliceCount === 1) {
      return whole(1);
    }
    const share = segment.value / total;
    if (share < LEAST) {
      return words.lessThanText(fine(LEAST));
    }
    if (share >= WHOLE_FROM && share < WHOLE_TO) {
      return whole(share);
    }
    const written = fine(share);
    return written === fine(1) ? words.moreThanText(fine(MOST)) : written;
  };
};
