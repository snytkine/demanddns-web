import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { canonicalUrl, pages, sitemapPages, type SitePage } from '../src/config/pages.ts';
import { site } from '../src/config/site.ts';

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has nothing that matches ${String(pattern)}`);
  return html.replace(pattern, () => replacement);
}

function withTitle(html: string, title?: string): string {
  const full = title ? `${title} — ${site.name}` : site.homeTitle;
  return replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeXml(full)}</title>`);
}

/** index.html with the title, description and canonical address of one page. */
export function pageHtml(html: string, page: SitePage): string {
  return replaceOnce(
    withTitle(html, page.title),
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeXml(page.description)}" />
    <link rel="canonical" href="${escapeXml(canonicalUrl(page.path))}" />`,
  );
}

/** The file GitHub Pages serves for a path: `/features` is `features.html`, without a redirect. */
export function pageFile(path: string): string {
  return path === '/' ? 'index.html' : `${path.slice(1)}.html`;
}

/**
 * sitemap.xml: the full address of every page that has content, and when its text last changed if that is known. It has
 * no `priority` or `changefreq`, which search engines ignore.
 */
export function sitemapXml(lastModified: (page: SitePage) => string | undefined): string {
  const urls = sitemapPages.map((page) => {
    const date = lastModified(page);
    const lastmod = date ? `\n    <lastmod>${escapeXml(date)}</lastmod>` : '';
    return `  <url>\n    <loc>${escapeXml(canonicalUrl(page.path))}</loc>${lastmod}\n  </url>\n`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('')}</urlset>
`;
}

export type Git = (...args: string[]) => string;

const runGit: Git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

/**
 * When the text of a page was last committed. Nothing without the full history: in a shallow clone every
 * file seems to have changed in the last commit.
 */
export function lastCommit(page: SitePage, git: Git = runGit): string | undefined {
  if (page.sources.length === 0) return undefined;
  try {
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return undefined;
    return git('log', '-1', '--format=%cI', '--', ...page.sources) || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Writes an HTML file for every page, 404.html and sitemap.xml. GitHub Pages answers an address without
 * a file with status 404, even though 404.html shows the page, and search engines leave such pages out.
 */
export function seoFiles(lastModified: (page: SitePage) => string | undefined = lastCommit): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) throw new Error('the build has no output folder');
      const html = readFileSync(join(dir, 'index.html'), 'utf8');
      for (const page of pages) writeFileSync(join(dir, pageFile(page.path)), pageHtml(html, page));
      writeFileSync(join(dir, '404.html'), withTitle(html, 'Page not found'));
      writeFileSync(join(dir, 'sitemap.xml'), sitemapXml(lastModified));
    },
  };
}
