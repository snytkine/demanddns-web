import { useEffect } from 'react';
import { findPage } from '../config/pages';
import { canonicalUrl } from '../config/site';

/**
 * Keeps the description and the canonical address in the head right while the visitor moves between
 * pages; the build wrote those of the page that was opened first. Browsers share the canonical address.
 */
export function usePageMetadata(path: string): void {
  useEffect(() => {
    // The router also shows a page for its address with a slash at the end.
    const page = findPage(path.replace(/(.)\/+$/, '$1'));
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!page) {
      canonical?.remove();
      return;
    }
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl(page.path);
    document.head.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  }, [path]);
}
