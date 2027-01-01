import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  headTags,
  PAGE_PATHS,
  pageDocument,
  pageHead,
  sitemap,
} from './pagehead.js';

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** The addresses of the site's routes, from the router's own list, without its dynamic ones. */
const routePaths = () => {
  const [, list = ''] =
    /interface FileRoutesByFullPath \{([^}]*)\}/.exec(
      read('src/routes.gen.ts'),
    ) ?? [];
  return [...list.matchAll(/'([^']+)':/g)]
    .map(([, path = '']) => (path === '/' ? path : path.replace(/\/$/, '')))
    .filter((path) => !path.includes('$'));
};

describe('pageHead', () => {
  it('has a page for every route, so the build leaves none out', () => {
    const routes = routePaths();
    expect(routes.length).toBeGreaterThan(100);
    expect(routes.filter((path) => !PAGE_PATHS.includes(path))).toEqual([]);
  });

  it('has a page only where there is a route', () => {
    const routes = routePaths();
    expect(
      PAGE_PATHS.filter(
        (path) =>
          !routes.includes(path) && !path.startsWith('/tracker/projects/'),
      ),
    ).toEqual([]);
  });

  it('gives each page a title and a description of its own', () => {
    const heads = PAGE_PATHS.map(pageHead);
    expect(new Set(heads.map(({ title }) => title)).size).toBe(heads.length);
    expect(
      heads.filter(({ description }) => /^$|`|undefined/.test(description)),
    ).toEqual([]);
  });

  it('reads an address with a slash at its end as the page without it', () => {
    expect(pageHead('/components/piechart/')).toBe(
      pageHead('/components/piechart'),
    );
  });

  it('keeps an address without a page out of search engines', () => {
    expect(pageHead('/nowhere').title).toBe('Page not found – React Patina');
    expect(headTags('/nowhere')).toContain('content="noindex"');
    expect(headTags('/nowhere')).not.toContain('canonical');
  });
});

describe('headTags', () => {
  const structured = (path: string): unknown => {
    const [, json] =
      /<script type="application\/ld\+json">(.*)<\/script>/.exec(
        headTags(path),
      ) ?? [];
    return json === undefined ? undefined : JSON.parse(json);
  };

  it('names the site, the repository and the npm package as one project', () => {
    const names = {
      name: 'React Patina',
      alternateName: ['Patina', '@skonkwerks/patina'],
    };
    expect(structured('/')).toMatchObject({
      '@graph': [
        { '@type': 'WebSite', ...names, url: 'https://reactpatina.com/' },
        {
          '@type': 'SoftwareSourceCode',
          ...names,
          sameAs: [
            'https://github.com/skonkwerks/patina',
            'https://www.npmjs.com/package/@skonkwerks/patina',
          ],
        },
      ],
    });
  });

  it('describes the project on the front page alone', () => {
    expect(structured('/components')).toBeUndefined();
  });
});

describe('pageDocument', () => {
  it("puts one title, one description and the page's content into index.html", () => {
    const html = pageDocument(
      read('index.html'),
      '/components/piechart',
      '<h1>Costs $& more</h1>',
    );
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<title>Pie chart – React Patina</title>');
    expect(html).toContain(
      '<link rel="canonical" href="https://reactpatina.com/components/piechart" />',
    );
    expect(html).toContain('<div id="root"><h1>Costs $& more</h1></div>');
  });

  it('fails on a template without the parts it fills in', () => {
    expect(() => pageDocument('<html></html>', '/', '')).toThrow('has no');
  });
});

describe('sitemap', () => {
  it('lists the pages, and not single examples or made-up projects', () => {
    expect(sitemap()).toContain(
      '<loc>https://reactpatina.com/components/piechart</loc>',
    );
    expect(sitemap()).not.toContain('/examples/');
    expect(sitemap()).toContain('/tracker/projects</loc>');
    expect(sitemap()).not.toContain('/tracker/projects/');
  });
});
