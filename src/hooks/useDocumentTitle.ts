import { useEffect } from 'react';
import { documentTitle } from '../config/site';

/**
 * Names the browser tab after the page shown (WCAG 2.4.2). Screen readers read the title when a page
 * opens, and it tells tabs and history entries apart. Without a page name the title is that of the home page.
 */
export function useDocumentTitle(page?: string): void {
  useEffect(() => {
    document.title = documentTitle(page);
  }, [page]);
}
