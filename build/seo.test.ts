import { describe, expect, it } from 'vitest';
import type { SitePage } from '../src/config/pages';
import { lastCommit, latestDate, notFoundHtml, pageFile, pageHtml, sitemapXml } from './seo';

const page: SitePage = { path: '/a', title: 'A', description: 'Zones & "records"', sources: ['a.md'] };
const html = '<title>x</title><meta name="description" content="x"><div id="root"></div>';

describe('pageHtml', () => {
  it('puts the text of the page in, and escapes its description', () => {
    const made = pageHtml(html, page, { markup: '<h1>$& A</h1>', releases: '{"a":1}' });

    expect(made).toContain('<div id="root" data-page="/a"><h1>$& A</h1></div>');
    expect(made).toContain('<meta name="description" content="Zones &amp; &quot;records&quot;" />');
    expect(made).toContain('<script type="application/json" id="release-data">{"a":1}</script>');
    expect(made).toContain('<title>A — Demand DNS</title>');
  });

  it('stops the build when index.html has nothing to replace', () => {
    expect(() => pageHtml('<title>x</title><div id="root"></div>', page, { markup: '' })).toThrow(
      'nothing that matches',
    );
    expect(() => notFoundHtml('<title>x</title>', { markup: '' })).toThrow('nothing that matches');
  });
});

describe('pageFile', () => {
  it('is the file GitHub Pages serves for the path', () => {
    expect(['/', '/features', '/documentation/zones'].map(pageFile)).toEqual([
      'index.html',
      'features.html',
      'documentation/zones.html',
    ]);
  });
});

describe('sitemapXml', () => {
  it('gives a date only to the pages that have one', () => {
    const xml = sitemapXml([page, { ...page, path: '/b' }], ({ path }) =>
      path === '/a' ? '2026-12-25T06:00:00-05:00' : undefined,
    );

    expect(xml).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset /);
    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
    expect(xml).toContain('<loc>https://demanddns.com/a</loc>\n    <lastmod>2026-12-25T06:00:00-05:00</lastmod>');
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

describe('latestDate', () => {
  it('is the later date, also across time zones, or the one that is known', () => {
    expect(latestDate('2026-12-25T06:00:00-05:00', '2026-12-25T10:00:00Z')).toBe('2026-12-25T06:00:00-05:00');
    expect(latestDate('2026-12-25T06:00:00-05:00', '2026-12-25T12:00:00Z')).toBe('2026-12-25T12:00:00Z');
    expect(latestDate(undefined, '2026-12-25T10:00:00Z')).toBe('2026-12-25T10:00:00Z');
    expect(latestDate('2026-12-25T10:00:00Z', undefined)).toBe('2026-12-25T10:00:00Z');
    expect(latestDate(undefined, undefined)).toBeUndefined();
  });
});
