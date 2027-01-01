'use client';

import type { Messages } from '../../internal/messages.js';
import type { ChartFormatters } from './formatters.js';
import type { ZoomEvent } from './zoom.js';

const wordsFor = (
  event: ZoomEvent,
  messages: Messages['chart'],
  xFull: ChartFormatters['xFull'],
) => {
  switch (event.type) {
    case 'entered':
      return messages.zoomEnteredText;
    case 'started':
      return messages.zoomStartedText(xFull(event.at));
    case 'repeated':
      return messages.zoomRepeatedText;
    case 'zoomed':
      return messages.zoomedText(xFull(event.span.from), xFull(event.span.to));
    case 'canceled':
      return messages.zoomCanceledText;
    case 'reset':
      return messages.zoomResetText;
  }
};

/** What the zoom last did, said to a screen reader from a region that stands from the start. */
export const ZoomWords = ({
  event,
  messages,
  xFull,
  className,
}: Readonly<{
  event: ZoomEvent | undefined;
  messages: Messages['chart'];
  xFull: ChartFormatters['xFull'];
  className: string;
}>) => (
  <div role='status' className={className}>
    {event !== undefined && wordsFor(event, messages, xFull)}
  </div>
);
