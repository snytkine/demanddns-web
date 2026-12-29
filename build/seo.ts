import { execFileSync } from 'node:child_process';
import type { SitePage } from '../src/config/pages.ts';
import { canonicalUrl, documentTitle, site } from '../src/config/site.ts';

/** The picture that chat apps and social networks show for a link to the site; made from `build/og-image.svg`. */
export const previewImage = {
  file: 'og-image.png',
  width: 1200,
  height: 630,
  alt: 'Demand DNS: a DNS server for your own network, for macOS, Windows and Linux',
} as const;

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Replaces what must be in the file exactly once, so a changed index.html stops the build and not the site. */
function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has nothing that matches ${String(pattern)}`);
  return html.replace(pattern, () => replacement);
}

/** The tags that describe a page to search engines, chat apps and social networks. */
function headTags(page: SitePage): string {
  const title = documentTitle(page.title);
  const url = canonicalUrl(page.path);
  const image = canonicalUrl(`/${previewImage.file}`);
  const named: readonly (readonly ['name' | 'property', string, string])[] = [
    ['name', 'description', page.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', site.name],
    ['property', 'og:title', title],
    ['property', 'og:description', page.description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:image:width', String(previewImage.width)],
    ['property', 'og:image:height', String(previewImage.height)],
    ['property', 'og:image:alt', previewImage.alt],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', page.description],
    ['name', 'twitter:image', image],
    ['name', 'twitter:image:alt', previewImage.alt],
  ];
  return [
    `<link rel="canonical" href="${escapeXml(url)}" />`,
    ...named.map(([kind, key, content]) => `<meta ${kind}="${key}" content="${escapeXml(content)}" />`),
  ].join('\n    ');
}

/** What the app rendered for a page, and the releases it used as JSON (see src/lib/releaseData.ts). */
export interface PageContent {
  readonly markup: string;
  readonly releases?: string | undefined;
}

const DESCRIPTION = /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/;

function withContent(html: string, title: string, id: string, { markup, releases }: PageContent): string {
  const titled = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeXml(title)}</title>`);
  // The app compares `data-page` with the address before it takes the HTML over (src/lib/startup.ts).
  const root = `<div id="root" data-page="${escapeXml(id)}">${markup}</div>`;
  const data = releases ? `\n    <script type="application/json" id="release-data">${releases}</script>` : '';
  return replaceOnce(titled, /<div id="root"><\/div>/, root + data);
}

/** index.html with the text of one page, its title and the tags that describe it. */
export function pageHtml(html: string, page: SitePage, content: PageContent): string {
  return replaceOnce(withContent(html, documentTitle(page.title), page.path, content), DESCRIPTION, headTags(page));
}

/** The page for addresses that do not exist. It stands in for any address, so it names none. */
export function notFoundHtml(html: string, content: PageContent): string {
  return withContent(html, documentTitle('Page not found'), '404', content);
}

/** The file GitHub Pages serves for a path: `/features` is `features.html`, without a redirect. */
export function pageFile(path: string): string {
  return path === '/' ? 'index.html' : `${path.slice(1)}.html`;
}

/**
 * sitemap.xml: the full address of every page, and when its text last changed if that is known. It has
 * no `priority` or `changefreq`, which search engines ignore.
 */
export function sitemapXml(pages: readonly SitePage[], lastModified: (page: SitePage) => string | undefined): string {
  const urls = pages.map((page) => {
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

/** The later of two ISO 8601 dates, of which each may be unknown. */
export function latestDate(first: string | undefined, second: string | undefined): string | undefined {
  if (!first || !second) return first ?? second;
  return Date.parse(first) > Date.parse(second) ? first : second;
}
