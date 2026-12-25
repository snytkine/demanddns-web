import { useEffect } from 'react';
import { site } from '../config/site';

/** The title of the browser tab: the page, then the site, as in "Features — Demand DNS". */
export function documentTitle(page?: string): string {
  return page ? `${page} — ${site.name}` : site.homeTitle;
}

/**
 * Names the browser tab after the page shown (WCAG 2.4.2). Screen readers read the title when a page
 * opens, and it tells tabs and history entries apart. Without a page name the title is that of the home page.
 */
export function useDocumentTitle(page?: string): void {
  useEffect(() => {
    document.title = documentTitle(page);
  }, [page]);
}
