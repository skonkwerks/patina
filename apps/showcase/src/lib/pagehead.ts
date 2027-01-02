import { REPOSITORY, SITE } from './agentguide.js';
import { componentDocs } from './docs/registry.js';
import { galleryGroups } from './gallery.js';
import { guides } from './guides/registry.js';
import { seedProjects } from './projects.js';

/** What a page says of itself to a search engine and to an app that previews a link to it. */
export type PageHead = Readonly<{
  title: string;
  description: string;
  /**
   * Whether search engines may list it: not an example's own window, a made-up project of the sample
   * app, nor an address without a page.
   */
  isListed: boolean;
}>;

/** The library's full name, which search engines tell from other projects called Patina. */
const NAME = 'React Patina';

const NPM = 'https://www.npmjs.com/package/@skonkwerks/patina';

const SUMMARY =
  'React Patina is an open-source library of accessible React components for the web, built on React Aria Components and styled with Tailwind CSS: forms, tables, charts, dashboards and overlays. It works with Vite, Next.js and server-side rendering (SSR).';

const listed = (title: string, description: string): PageHead => ({
  title: `${title} – ${NAME}`,
  description,
  isListed: true,
});

const heads: ReadonlyMap<string, PageHead> = new Map([
  [
    '/',
    {
      title: `${NAME} – React components built on React Aria and Tailwind CSS`,
      description: SUMMARY,
      isListed: true,
    },
  ],
  [
    '/components',
    listed(
      'Components',
      'Examples and API reference for every Patina component and hook.',
    ),
  ],
  [
    '/tracker',
    listed('Sample app', 'A sample project tracker, built only from Patina.'),
  ],
  [
    '/tracker/dashboard',
    listed(
      'Dashboard (sample app)',
      'A dashboard of charts to move, resize, remove and add in the sample app, built only from Patina.',
    ),
  ],
  [
    '/tracker/projects',
    listed(
      'Projects (sample app)',
      'A searchable, sortable table of projects in the sample app, built only from Patina.',
    ),
  ],
  [
    '/tracker/settings',
    listed(
      'Settings (sample app)',
      'A settings form in the sample app, built only from Patina.',
    ),
  ],
  ...seedProjects.map((project): [string, PageHead] => [
    `/tracker/projects/${project.id}`,
    {
      ...listed(`${project.name} (sample app)`, project.summary),
      isListed: false,
    },
  ]),
  ...guides.map((guide): [string, PageHead] => [
    `/${guide.slug}`,
    listed(`${guide.title} with Next.js`, guide.summary.replaceAll('`', '')),
  ]),
  ...galleryGroups.map((group): [string, PageHead] => [
    group.href,
    listed(
      group.href === '/components/hooks'
        ? group.title
        : `${group.title} components`,
      `${group.description}. Examples of Patina's React components.`,
    ),
  ]),
  ...componentDocs.map((doc): [string, PageHead] => [
    `/components/${doc.slug}`,
    // The summary is Markdown, whose code marks a search result would show as they are.
    listed(doc.title, doc.summary.replaceAll('`', '')),
  ]),
  ...componentDocs.flatMap((doc) =>
    doc.examples
      .filter((example) => example.frame !== undefined)
      .map((example): [string, PageHead] => [
        `/examples/${doc.slug}/${example.file}`,
        {
          title: `${doc.title}: ${example.title} – ${NAME}`,
          description: `An example of ${doc.title}, in a window of its own.`,
          isListed: false,
        },
      ]),
  ),
]);

/** Every address the build makes a page for. */
export const PAGE_PATHS: readonly string[] = [...heads.keys()];

/** A page's title and description, by its address; an address with no page has the not-found page's. */
export const pageHead = (path: string): PageHead =>
  heads.get(path.length > 1 ? path.replace(/\/$/, '') : path) ?? {
    title: `Page not found – ${NAME}`,
    description: 'There is no page at this address.',
    isListed: false,
  };

const escapes: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const escapeHtml = (text: string) =>
  text.replaceAll(/[&<>"]/g, (character) => escapes[character] ?? character);

/**
 * The front page's structured data (https://schema.org): the site's name, and that the site, the
 * repository and the npm package are one project.
 */
const structuredData = (): string => {
  const names = {
    name: NAME,
    alternateName: ['Patina', '@skonkwerks/patina'],
    url: `${SITE}/`,
  };
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', ...names },
      {
        '@type': 'SoftwareSourceCode',
        ...names,
        description: SUMMARY,
        codeRepository: REPOSITORY,
        sameAs: [REPOSITORY, NPM],
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'Web browser',
        license: 'https://opensource.org/license/mit',
      },
    ],
  };
  // A `<` in the text could end the script element.
  const json = JSON.stringify(data).replaceAll('<', String.raw`\u003c`);
  return `<script type="application/ld+json">${json}</script>`;
};

/** A page's tags for its document's head: what it is called, what it is about, and where it is. */
export const headTags = (path: string): string => {
  const head = pageHead(path);
  const title = escapeHtml(head.title);
  const description = escapeHtml(head.description);
  const url = `${SITE}${path}`;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(head.isListed
      ? [
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="${NAME}" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta name="twitter:card" content="summary" />`,
        ]
      : [`<meta name="robots" content="noindex" />`]),
    ...(path === '/' ? [structuredData()] : []),
  ].join('\n    ');
};

/** Puts `value` in place of the one `part` of the built `index.html`, which fails if it has changed. */
const replaceOnce = (html: string, part: RegExp, value: string) => {
  if (!part.test(html)) {
    throw new Error(`The built index.html has no ${String(part)}`);
  }
  return html.replace(part, () => value);
};

/** A page's whole document: the built `index.html` with the page's head and its content. */
export const pageDocument = (
  template: string,
  path: string,
  content: string,
): string => {
  const untitled = replaceOnce(
    template,
    /<meta\s+name="description"[^>]*>\s*/,
    '',
  );
  const headed = replaceOnce(untitled, /<title>[^<]*<\/title>/, headTags(path));
  return replaceOnce(
    headed,
    /<div id="root"><\/div>/,
    `<div id="root">${content}</div>`,
  );
};

/** The addresses a search engine may list, for `sitemap.xml`. */
export const sitemap = (): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...PAGE_PATHS.filter((path) => pageHead(path).isListed).map(
      (path) => `  <url><loc>${SITE}${path}</loc></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

/** `robots.txt`: every crawler may read every page, and the sitemap names them. */
export const ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
