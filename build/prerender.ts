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
import { lastCommit, notFoundHtml, pageFile, pageHtml, sitemapXml } from './seo.ts';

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

/** Writes the static pages into `folder`, which holds the built app. Gives the number of pages. */
export async function prerender(folder: string): Promise<number> {
  const html = readFileSync(join(folder, 'index.html'), 'utf8');
  if (!html.includes('<div id="root"></div>')) {
    throw new Error('dist/index.html has its text already. Run "npm run build" first, or "npm run build:static".');
  }
  const { base, pages, render, sitemapPages } = await loadSite();
  if (!html.includes(`src="${base}assets/`)) {
    throw new Error(
      `The app was not built for ${base}. Use the same BASE_PATH for the build and for the static pages.`,
    );
  }
  for (const page of pages) {
    const file = join(folder, pageFile(page.path));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageHtml(html, page, render(page.path)));
  }
  writeFileSync(join(folder, '404.html'), notFoundHtml(html, render('/404')));
  writeFileSync(join(folder, 'sitemap.xml'), sitemapXml(sitemapPages, lastCommit));
  return pages.length;
}

if (import.meta.main) {
  const count = await prerender(join(root, 'dist'));
  process.stdout.write(`Wrote ${String(count)} static pages, 404.html and sitemap.xml to dist.\n`);
}
