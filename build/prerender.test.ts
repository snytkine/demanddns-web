import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { docTopics } from '../src/config/documentation';
import { pages, sitemapPages } from '../src/config/pages';
import { canonicalUrl, documentTitle } from '../src/config/site';
import { prerender } from './prerender';
import { pageFile, previewImage } from './seo';

const root = resolve(import.meta.dirname, '..');

/** The real build of the site, as the deploy workflow makes it. */
describe('the static site', () => {
  let folder = '';
  let count = 0;
  const read = (file: string) => readFileSync(join(folder, file), 'utf8');
  const open = (file: string) => new DOMParser().parseFromString(read(file), 'text/html');
  const content = (page: Document, key: string) =>
    page.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content');

  beforeAll(async () => {
    folder = mkdtempSync(join(tmpdir(), 'site-'));
    await build({
      root,
      configFile: join(root, 'vite.config.ts'),
      logLevel: 'silent',
      build: { outDir: folder, emptyOutDir: true },
    });
    count = await prerender(folder);
  }, 60_000);
  afterAll(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  it('has a file for every page, with its text, title, description and address', () => {
    expect(count).toBe(pages.length);
    for (const { path, title, description } of pages) {
      const page = open(pageFile(path));
      expect(page.title, path).toBe(documentTitle(title));
      expect(content(page, 'description'), path).toBe(description);
      expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href'), path).toBe(canonicalUrl(path));
      expect(page.querySelectorAll('h1'), path).toHaveLength(1);
      expect(page.getElementById('root')?.dataset.page, path).toBe(path);
    }
  });

  it('has the whole text of every documentation topic', () => {
    for (const topic of docTopics) {
      const article = open(`documentation/${topic.id}.html`).querySelector('.docs__article');
      expect(article?.querySelector('h2')?.textContent, topic.id).toBe(topic.title);
      expect(article?.textContent.length, topic.id).toBeGreaterThan(200);
    }
    // The start page is not a copy of the first topic.
    expect(open('documentation.html').querySelector('.docs__article h2')?.textContent).toBe('All topics');
  });

  it('has a link preview on every page, with a picture that exists in the size it says', () => {
    for (const { path, title, description } of pages) {
      const page = open(pageFile(path));
      for (const card of ['og', 'twitter']) {
        expect(content(page, `${card}:title`), path).toBe(documentTitle(title));
        expect(content(page, `${card}:description`), path).toBe(description);
        expect(content(page, `${card}:image`), path).toBe(canonicalUrl(`/${previewImage.file}`));
        expect(content(page, `${card}:image:alt`), path).toBe(previewImage.alt);
      }
      expect(content(page, 'og:url'), path).toBe(canonicalUrl(path));
    }
    const picture = readFileSync(join(folder, previewImage.file));
    expect([picture.readUInt32BE(16), picture.readUInt32BE(20)]).toEqual([previewImage.width, previewImage.height]);
  });

  it('only loads files that exist', () => {
    for (const { path } of pages) {
      const files = [...open(pageFile(path)).querySelectorAll('[src], link[href]:not([rel="canonical"])')]
        .map((element) => element.getAttribute('src') ?? element.getAttribute('href') ?? '')
        .filter((address) => !address.startsWith('data:'));
      expect(files.length, path).toBeGreaterThan(0);
      for (const file of files) expect(existsSync(join(folder, file)), `${path}: ${file}`).toBe(true);
    }
  });

  it('has a 404 page without an address of its own', () => {
    const page = open('404.html');

    expect(page.title).toBe('Page not found — Demand DNS');
    expect(page.querySelector('h1')?.textContent).toBe('Page not found');
    expect(page.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('has a sitemap with the pages that have content, and a robots.txt that points to it', () => {
    const addresses = [...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);

    expect(addresses).toEqual(sitemapPages.map(({ path }) => canonicalUrl(path)));
    expect(read('robots.txt').split(/\r?\n/)).toEqual(
      expect.arrayContaining(['User-agent: *', 'Allow: /', `Sitemap: ${canonicalUrl('/sitemap.xml')}`]),
    );
    expect(existsSync(join(folder, '.nojekyll'))).toBe(true);
  });

  it('says what to do when the pages were made already, and leaves nothing behind', async () => {
    await expect(prerender(folder)).rejects.toThrow('npm run build:static');
    expect(readdirSync(root).filter((name) => name.startsWith('.prerender-'))).toEqual([]);
  });
});
