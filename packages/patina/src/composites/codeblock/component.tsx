'use client';

import { type CSSProperties, type ReactNode, useMemo } from 'react';

import { useMessages } from '../../internal/messages.js';
import { CopyButton } from '../copybutton/index.js';
import { codeBlockStyles, TOKEN_COLORS } from './styles.js';
import { type CodeHighlight, type CodeLine, plainLines } from './tokens.js';

export type CodeBlockProps = {
  /** The code, which is also the text that is copied. */
  code: string;
  /** The language of the code, such as `tsx`, as `highlight` names it. */
  language?: string;
  /** The text of the header, such as a file name or a language. */
  title?: string;
  /**
   * Splits the code into colored tokens, such as the function that `createShikiHighlight` returns.
   * Define it outside the component or memoize it: the code is highlighted again when it changes.
   * Without it, the code has no colors.
   */
  highlight?: CodeHighlight;
  /**
   * The highlighted lines of `code`, instead of `highlight`. They are displayed in place of `code`,
   * which is still the text that is copied, so the two must match. Use it when the code is highlighted
   * during a build or in a server component, which cannot pass a function to a client component.
   */
  lines?: readonly CodeLine[];
  /** Whether the line numbers are displayed. They are not copied. Defaults to `false`. */
  hasLineNumbers?: boolean;
  /**
   * Whether long lines wrap. Otherwise, the code scrolls horizontally. Defaults to `false`.
   */
  isWrapped?: boolean;
  /** Whether the copy button is displayed. Defaults to `true`. */
  hasCopyButton?: boolean;
  /** Actions in the header before the copy button, such as an `IconButton` that downloads a file. */
  actions?: ReactNode;
  /**
   * The accessible name of the code. Defaults to the `title`, the `language` or the
   * `codeBlock.label` message.
   */
  'aria-label'?: string;
  /** Additional class names for the size and layout, such as `max-h-96`. */
  className?: string;
};

/**
 * Displays code, with an optional title, line numbers, colors and a button that copies it. Use
 * `highlight` to connect a syntax highlighter; none is included.
 */
export const CodeBlock = ({
  code,
  language,
  title,
  highlight,
  lines: givenLines,
  hasLineNumbers = false,
  isWrapped = false,
  hasCopyButton = true,
  actions,
  'aria-label': label,
  className,
}: CodeBlockProps) => {
  const words = useMessages().codeBlock;
  const lines = useMemo(
    () => givenLines ?? highlight?.(code, language) ?? plainLines(code),
    [givenLines, highlight, code, language],
  );
  const styles = codeBlockStyles({ hasLineNumbers, isWrapped });
  const hasHeader = title !== undefined || Boolean(actions);
  const copyButton = hasCopyButton && (
    <CopyButton
      size='sm'
      value={code}
      aria-label={words.copyLabel(label ?? title)}
    />
  );
  const size: CSSProperties & Record<'--code-number-width', string> = {
    // The widest number and the space after it (`pe-4`).
    '--code-number-width': `calc(${String(lines.length).length}ch + 1rem)`,
  };
  return (
    <div className={styles.root({ className })}>
      {hasHeader && (
        <div className={styles.header()}>
          <span className={styles.title()}>{title}</span>
          {actions}
          {copyButton}
        </div>
      )}
      <div className={styles.body()}>
        <div
          role='region'
          // Focusable, so that the code can be scrolled with a keyboard.
          tabIndex={0}
          aria-label={label ?? title ?? language ?? words.label}
          className={styles.scroller()}
        >
          {/* Code reads from left to right in every language. */}
          <pre dir='ltr' style={size} className={styles.pre()}>
            <code>
              {lines.map((line, at) => {
                // A line's place is its only identity, as a token's is in its line.
                const number = String(at + 1);
                return (
                  <span key={number} className={styles.line()}>
                    {hasLineNumbers && (
                      <span aria-hidden className={styles.number()}>
                        {number}
                      </span>
                    )}
                    <span className={styles.text()}>
                      {line.map(({ text, kind }, place) => {
                        const key = String(place);
                        return (
                          <span
                            key={key}
                            className={kind && TOKEN_COLORS[kind]}
                          >
                            {text}
                          </span>
                        );
                      })}
                      {'\n'}
                    </span>
                  </span>
                );
              })}
            </code>
          </pre>
        </div>
        {!hasHeader && hasCopyButton && (
          <div className={styles.corner()}>{copyButton}</div>
        )}
      </div>
    </div>
  );
};
CodeBlock.displayName = 'CodeBlock';
