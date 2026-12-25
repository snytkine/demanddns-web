import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { canonicalUrl, pages, sitemapPages, type SitePage } from '../src/config/pages';
import { documentTitle } from '../src/hooks/useDocumentTitle';
import { lastCommit, pageFile, pageHtml, seoFiles, sitemapXml } from './seo';

const page: SitePage = { path: '/a', title: 'A', description: 'Zones & "records"', sources: ['a.md'] };

describe('pageHtml', () => {
  it('escapes the description', () => {
    const html = pageHtml('<meta name="description" content="x"><title>x</title>', page);

    expect(html).toContain('content="Zones &amp; &quot;records&quot;"');
  });

  it('stops the build when index.html has no description to replace', () => {
    expect(() => pageHtml('<title>x</title>', page)).toThrow('index.html has nothing that matches');
  });
});

describe('sitemapXml', () => {
  it('gives a date only to the pages that have one', () => {
    const xml = sitemapXml((entry) => (entry.path === '/features' ? '2026-12-25T06:00:00-05:00' : undefined));

    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
    expect(xml).toContain(
      '<loc>https://demanddns.com/features</loc>\n    <lastmod>2026-12-25T06:00:00-05:00</lastmod>',
    );
  });
});

describe('lastCommit', () => {
  const git =
    (shallow: string, date: string) =>
    (...args: string[]) =>
      args[0] === 'rev-parse' ? shallow : date;

  it('is the date of the last commit of the sources', () => {
    expect(lastCommit(page, git('false', '2026-12-25T06:00:00-05:00'))).toBe('2026-12-25T06:00:00-05:00');
  });

  it('is unknown in a shallow clone, for new files, without sources and without git', () => {
    expect(lastCommit(page, git('true', '2026-12-25T06:00:00-05:00'))).toBeUndefined();
    expect(lastCommit(page, git('false', ''))).toBeUndefined();
    expect(lastCommit({ ...page, sources: [] }, git('false', '2026-12-25'))).toBeUndefined();
    expect(
      lastCommit(page, () => {
        throw new Error('no git');
      }),
    ).toBeUndefined();
  });
});

describe('the built site', () => {
  let dir = '';
  const read = (file: string) => readFileSync(join(dir, file), 'utf8');

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'site-'));
    await build({
      configFile: false,
      logLevel: 'silent',
      plugins: [
        // The app itself does not matter here.
        { name: 'no-app', enforce: 'pre', load: (id) => (id.endsWith('main.tsx') ? 'export {}' : null) },
        seoFiles(() => undefined),
      ],
      build: { outDir: dir, emptyOutDir: true },
    });
  }, 30_000);
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('has a file for every page, with its own title, description and address', () => {
    for (const { path, title, description } of pages) {
      const html = read(pageFile(path));
      expect(html, path).toContain(`<title>${documentTitle(title)}</title>`);
      expect(html, path).toContain(`<meta name="description" content="${description}" />`);
      expect(/rel="canonical" href="([^"]*)"/.exec(html)?.[1], path).toBe(canonicalUrl(path));
      expect(html, path).toContain('<div id="root"></div>');
    }
  });

  it('has a 404 page without an address of its own', () => {
    expect(read('404.html')).toContain('<title>Page not found — Demand DNS</title>');
    expect(read('404.html')).not.toContain('canonical');
  });

  it('has a sitemap with the pages that have content, and a robots.txt that points to it', () => {
    const addresses = [...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);

    expect(read('sitemap.xml')).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset /);
    expect(addresses).toEqual(sitemapPages.map(({ path }) => canonicalUrl(path)));
    expect(read('robots.txt').split(/\r?\n/)).toEqual(
      expect.arrayContaining(['User-agent: *', 'Allow: /', `Sitemap: ${canonicalUrl('/sitemap.xml')}`]),
    );
    expect(existsSync(join(dir, '.nojekyll'))).toBe(true);
  });
});
