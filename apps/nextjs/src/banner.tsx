/** Says on every page that this is not the library's own site, and leads to it. */
export const Banner = () => (
  <header className='bg-primary text-primary-foreground flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-3 text-sm'>
    <p>
      <strong>React Patina test site.</strong> These bare pages only check that
      the components work with server rendering in Next.js. The documentation is
      on the main site.
    </p>
    <a
      href='https://reactpatina.com/'
      className='outline-primary-foreground font-semibold underline underline-offset-4 outline-offset-4 focus-visible:outline-2'
    >
      Visit reactpatina.com
    </a>
  </header>
);
Banner.displayName = 'Banner';
