/**
 * Turns the built app in `dist` into static pages: an HTML file with the full text of every page,
 * 404.html and sitemap.xml. Run it after `npm run build`, with the same BASE_PATH:
 *
 *   npm run prerender
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import type * as ServerEntry from '../src/entry-server.tsx';
import type { SitePage } from '../src/config/pages.ts';
import { lastCommit, latestDate, notFoundHtml, pageFile, pageHtml, sitemapXml } from './seo.ts';

const root = resolve(import.meta.dirname, '..');

/** Builds the app for Node and loads it. The build is only needed until it is loaded. */
async function loadSite(): Promise<typeof ServerEntry> {
  // Inside the project, so the build finds the packages it imports.
  const folder = mkdtempSync(join(root, '.prerender-'));
  try {
    await build({
      root,
      configFile: join(root, 'vite.config.ts'),
      logLevel: 'warn',
      build: { ssr: 'src/entry-server.tsx', outDir: folder, copyPublicDir: false },
    });
    return (await import(pathToFileURL(join(folder, 'entry-server.js')).href)) as typeof ServerEntry;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** Asks GitHub like the browser does, with the token of the workflow if there is one: it allows more requests. */
const askGitHub: typeof fetch = (input, init) => {
  const headers = new Headers(init?.headers);
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
};

interface PrerenderOptions {
  readonly fetchImpl?: typeof fetch;
  /** Stop when GitHub cannot be reached, so the site that is online stays as it is. */
  readonly needsReleases?: boolean;
}

/**
 * Writes the static pages into `folder`, which holds the built app. Gives the number of pages and the
 * newest release of the app they show, or `null` without one.
 */
export async function prerender(
  folder: string,
  { fetchImpl = askGitHub, needsReleases = false }: PrerenderOptions = {},
): Promise<{ count: number; version: string | null }> {
  const html = readFileSync(join(folder, 'index.html'), 'utf8');
  if (!html.includes('<div id="root"></div>')) {
    throw new Error('dist/index.html has its text already. Run "npm run build" first, or "npm run build:static".');
  }
  const { base, fetchReleaseData, pages, render, serializeReleaseData, sitemapPages } = await loadSite();
  if (!html.includes(`src="${base}assets/`)) {
    throw new Error(
      `The app was not built for ${base}. Use the same BASE_PATH for the build and for the static pages.`,
    );
  }
  const data = await fetchReleaseData(fetchImpl);
  if (!data && needsReleases) throw new Error('GitHub did not answer with the releases of the app.');
  const releases = data ? serializeReleaseData(data) : undefined;
  const content = (path: string) => ({ markup: render(path, data), releases });

  for (const page of pages) {
    const file = join(folder, pageFile(page.path));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageHtml(html, page, content(page.path)));
  }
  writeFileSync(join(folder, '404.html'), notFoundHtml(html, content('/404')));
  const released = data?.notes[0]?.publishedAt ?? undefined;
  const lastModified = (page: SitePage) => latestDate(lastCommit(page), page.showsReleases && released);
  writeFileSync(join(folder, 'sitemap.xml'), sitemapXml(sitemapPages, lastModified));
  return { count: pages.length, version: data?.latest.version ?? null };
}

if (import.meta.main) {
  // On a developer's computer the pages can be made, and changes committed, without the Internet.
  const { count, version } = await prerender(join(root, 'dist'), { needsReleases: Boolean(process.env.CI) });
  process.stdout.write(`Wrote ${String(count)} static pages, 404.html and sitemap.xml to dist.\n`);
  process.stdout.write(
    version
      ? `The newest release is ${version}.\n`
      : 'WARNING: GitHub could not be reached, so the pages have no release notes and no direct download links.\n',
  );
}
