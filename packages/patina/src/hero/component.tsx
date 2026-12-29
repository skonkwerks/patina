import { type ReactNode, useId } from 'react';

import {
  HEADING_TAGS,
  type HeadingLevel,
  PAGE_HEADING_ATTRIBUTE,
} from '../internal/heading.js';
import { heroStyles } from './styles.js';

export type HeroProps = {
  /** The headline: a short line that says what the page offers, such as "React Aria, refined." */
  title: ReactNode;
  /**
   * The headline's heading element, which keeps the outline right: 2 by default, under the page's
   * own heading; 1 for a hero that opens a page with no other heading, which is then the page's
   * heading: it takes the focus when the focus would otherwise fall (`focusPageHeading`), without
   * being a Tab stop, as `Header`'s does.
   */
  level?: HeadingLevel;
  /** The lead under the headline: a sentence or two, in larger text. */
  description?: ReactNode;
  /** The ways in, under the lead, such as `LinkButton`s; they wrap onto more lines as needed. */
  actions?: ReactNode;
  /** Anything more the hero holds, after the actions, such as an install command. */
  children?: ReactNode;
  /**
   * Artwork filling the hero behind its copy: decorative, so hidden from assistive technology,
   * passing the pointer through, and not drawn in forced colors or in print. It is masked out from
   * behind the copy's column and comes in beside it, so the copy keeps its contrast; where the
   * hero is no wider than the column, as on a phone, it is not seen. An `svg` or image that fills
   * its box (`size-full`) and draws its subject at the end suits it.
   */
  backdrop?: ReactNode;
  /** Layout only, such as a margin; merged last. */
  className?: string;
};

/**
 * A hero, the section that opens a page and says what it offers: a headline, a lead, the ways in,
 * and anything more, over a decorative backdrop. The section is named by its headline, so it is a
 * region assistive technology can reach by that name; everything in it is real text and real
 * controls, the backdrop decoration alone.
 */
export const Hero = ({
  title,
  level = 2,
  description,
  actions,
  children,
  backdrop,
  className,
}: HeroProps) => {
  const titleId = useId();
  const Heading = HEADING_TAGS[level];
  const styles = heroStyles();
  return (
    <section aria-labelledby={titleId} className={styles.root({ className })}>
      {backdrop !== undefined && (
        <div aria-hidden className={styles.backdrop()}>
          {backdrop}
        </div>
      )}
      <div className={styles.content()}>
        <Heading
          id={titleId}
          className={styles.title()}
          tabIndex={level === 1 ? -1 : undefined}
          {...{ [PAGE_HEADING_ATTRIBUTE]: level === 1 || undefined }}
        >
          {title}
        </Heading>
        {description !== undefined && (
          <div className={styles.description()}>{description}</div>
        )}
        {actions !== undefined && (
          <div className={styles.actions()}>{actions}</div>
        )}
        {children}
      </div>
    </section>
  );
};
