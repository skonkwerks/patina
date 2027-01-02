import { useEffect, useState } from 'react';

import {
  CodeBlock,
  type CodeHighlight,
  createShikiHighlight,
} from '@skonkwerks/patina';

const code = `import { useState } from 'react';

// Adds one to the count on each press.
export const Counter = ({ start = 0 }: { start?: number }) => {
  const [count, setCount] = useState(start);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Pressed {count} times
    </button>
  );
};`;

/** Loads Shiki with one language, in files of their own that only this page requests. */
const loadHighlight = async () => {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] =
    await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);
  const highlighter = await createHighlighterCore({
    langs: [import('shiki/langs/tsx.mjs')],
    engine: createJavaScriptRegexEngine(),
  });
  return createShikiHighlight(highlighter);
};

const HighlightedCode = () => {
  const [highlight, setHighlight] = useState<CodeHighlight>();
  useEffect(() => {
    let isCurrent = true;
    void loadHighlight().then((loaded) => {
      if (isCurrent) {
        setHighlight(() => loaded);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);
  return (
    <CodeBlock
      className='w-full max-w-lg'
      title='counter.tsx'
      language='tsx'
      code={code}
      highlight={highlight}
    />
  );
};
HighlightedCode.displayName = 'HighlightedCode';

export default HighlightedCode;
