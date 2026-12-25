/** What `build/prerender.ts` needs of the site to write its static pages. It runs in Node, not in a browser. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import { ReleaseDataContext, type ReleaseData } from './lib/releaseData';

export { pages, sitemapPages } from './config/pages';
export { fetchReleaseData, serializeReleaseData } from './lib/releaseData';

/** The path the site is served under, with a slash at both ends. */
export const base = import.meta.env.BASE_URL;

/**
 * The HTML of the page at `path`, as the browser shows it before anything was clicked or loaded.
 * `releases` is what GitHub said about the releases, if it answered.
 */
export function render(path: string, releases: ReleaseData | null = null): string {
  return renderToString(
    <StaticRouter basename={base} location={`${base.replace(/\/$/, '')}${path}`}>
      <ReleaseDataContext value={releases}>
        <App />
      </ReleaseDataContext>
    </StaticRouter>,
  );
}
