'use client';

import { useState } from 'react';

/** What a live region says. Each time has its own `key`. */
export type Status = Readonly<{ text: string; key: number }>;

/**
 * What a live region says, and what makes it say something. Drawn in an element with the status's
 * `key`, the same words said twice running are a new element, so they are announced again.
 */
export const useStatus = () => {
  const [status, setStatus] = useState<Status>({ text: '', key: 0 });
  const say = (text: string) =>
    setStatus((last) => ({ text, key: last.key + 1 }));
  return [status, say] as const;
};
