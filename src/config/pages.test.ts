import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import app from '../App.tsx?raw';
import { docTopics, topicPath } from './documentation';
import { findPage, pages, sitemapPages } from './pages';
import { canonicalUrl, footerLinks, navItems } from './site';

describe('pages', () => {
  it('has every route of the site, and nothing else', () => {
    const routes = [...app.matchAll(/<Route\s+path="([^"*]+)"/g)].map((match) => match[1] ?? '');
    const expected = routes.flatMap((route) =>
      route === '/documentation/:topic?' ? ['/documentation', ...docTopics.map(({ id }) => topicPath(id))] : [route],
    );

    expect(pages.map((page) => page.path).sort()).toEqual(expected.sort());
  });

  it('names the pages as the links to them do', () => {
    for (const { path, label } of [...navItems, ...footerLinks]) {
      expect(findPage(path)?.title, path).toBe(path === '/' ? undefined : label);
    }
  });

  it('describes every page differently, short enough for a search result', () => {
    expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
    for (const { path, description } of pages) {
      expect(description.length, path).toBeGreaterThan(50);
      expect(description.length, path).toBeLessThanOrEqual(160);
    }
  });

  it('only names sources that exist', () => {
    for (const source of pages.flatMap((page) => page.sources)) expect(existsSync(source), source).toBe(true);
  });

  it('leaves a page out of the sitemap exactly as long as its text says "coming soon"', () => {
    for (const page of pages) {
      const texts = page.sources.filter((source) => /\.(md|txt)$/.test(source));
      const empty = texts.some((source) => /coming soon/i.test(readFileSync(source, 'utf8')));
      expect(sitemapPages.includes(page), page.path).toBe(!empty);
    }
  });

  it('gives full addresses', () => {
    expect(canonicalUrl('/')).toBe('https://demanddns.com/');
    expect(canonicalUrl('/features')).toBe('https://demanddns.com/features');
  });
});
