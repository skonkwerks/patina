'use client';

import { type ReactNode, use } from 'react';

import { Header, type HeaderProps } from '../header/index.js';
import { PageActionsContext } from '../internal/pageactions.js';
import { PhoneLayoutContext } from '../internal/phone.js';
import { pageStyles } from './styles.js';

type PageFrameProps = {
  /** The navigation path in the first row, typically `Breadcrumbs`. */
  breadcrumbs: ReactNode;
  /** The content of the page. */
  children: ReactNode;
  /** A message under the header, such as an `Alert` about a failed refresh. */
  notice?: ReactNode;
};

export type PageProps = PageFrameProps &
  Omit<HeaderProps, 'variant' | 'level'> &
  (
    | {
        /**
         * The width of the content: `workbench` uses the full width, and `welcome` a narrow
         * centered column. Defaults to `workbench`.
         */
        layout?: 'workbench';
        /**
         * Whether the page has the height of the window instead of scrolling. The last child fills
         * the remaining height; give it the class names `min-h-0 flex-1`. Only for the `workbench`
         * layout. Defaults to `false`.
         */
        fill?: boolean;
      }
    | { layout: 'welcome' }
  );

/**
 * The layout of a page in an `AppShell`: breadcrumbs, the `pageActions` of the shell, a `Header`,
 * a message and the content.
 */
export const Page = ({ breadcrumbs, children, notice, ...rest }: PageProps) => {
  const pageActions = use(PageActionsContext);
  const { isEnabled: hasPhoneLayout } = use(PhoneLayoutContext);
  const firstRow = (styles: ReturnType<typeof pageStyles>) => (
    <div className={styles.firstRow()}>
      <div className={styles.trail()}>{breadcrumbs}</div>
      {pageActions !== null && pageActions !== undefined && (
        <div className={styles.pageActions()}>{pageActions}</div>
      )}
    </div>
  );
  if (rest.layout === 'welcome') {
    const { layout, ...header } = rest;
    const styles = pageStyles({ layout, hasPhoneLayout });
    return (
      <div className={styles.root()}>
        <div className={styles.frame()}>{firstRow(styles)}</div>
        <div className={styles.welcomeBody()}>
          <div className={styles.welcomeColumn()}>
            <Header {...header} variant='page' />
            {notice}
            {children}
          </div>
        </div>
      </div>
    );
  }
  const { layout, fill = false, ...header } = rest;
  const styles = pageStyles({ layout, isFilling: fill, hasPhoneLayout });
  return (
    <div className={styles.root()}>
      <div className={styles.frame()}>
        <div className={styles.column()}>
          {firstRow(styles)}
          <Header {...header} variant='page' />
          {notice}
          {children}
        </div>
      </div>
    </div>
  );
};
