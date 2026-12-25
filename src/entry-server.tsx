/** What `build/prerender.ts` needs of the site to write its static pages. It runs in Node, not in a browser. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';

export { pages, sitemapPages } from './config/pages';

/** The path the site is served under, with a slash at both ends. */
export const base = import.meta.env.BASE_URL;

/** The HTML of the page at `path`, as the browser shows it before anything was clicked or loaded. */
export function render(path: string): string {
  return renderToString(
    <StaticRouter basename={base} location={`${base.replace(/\/$/, '')}${path}`}>
      <App />
    </StaticRouter>,
  );
}
