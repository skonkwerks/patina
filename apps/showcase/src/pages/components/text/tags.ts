import { type TokenFieldSegment, TokenFieldValue } from '@skonkwerks/patina';

/**
 * A tag list: text typed before a comma or a line break becomes a token, and the text after the last
 * separator stays text until it is ended.
 */
export class TagFieldValue extends TokenFieldValue {
  protected override tokenize(text: string): TokenFieldSegment[] {
    const parts = text.split(/[,\n]/);
    const last = parts.pop() ?? '';
    const tokens: TokenFieldSegment[] = parts
      .map((part) => part.trim())
      .filter((part) => part !== '')
      .map((part) => ({ type: 'token', text: part }));
    return [...tokens, { type: 'text', text: last }];
  }
}

export const startingTags = () =>
  new TagFieldValue([
    { type: 'token', text: 'design' },
    { type: 'token', text: 'research' },
    { type: 'text', text: '' },
  ]);
