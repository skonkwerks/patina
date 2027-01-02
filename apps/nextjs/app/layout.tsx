import './styles.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'React Patina test site (Next.js)',
  description:
    'Test pages for server rendering. The library is at https://reactpatina.com.',
  robots: { index: false, follow: false },
};

const Layout = ({ children }: { children: ReactNode }) => (
  <html
    lang='en'
    data-patina-theme='catppuccin'
    className='bg-canvas text-canvas-foreground'
  >
    <body>{children}</body>
  </html>
);
Layout.displayName = 'Layout';

export default Layout;
