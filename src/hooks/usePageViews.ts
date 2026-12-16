import { useEffect, useRef } from 'react';
import { analyticsPageTitle } from '../config/analytics';
import { trackPageView } from '../lib/analytics';

/**
 * Reports a page view each time the page on screen changes. The site is a single-page app, so the
 * browser loads only the first page; the router shows the others.
 *
 * Call it with the path of the page actually shown, after any transition: React runs the page's own
 * effects first, so `document.title` is already the new page's. A change of only the part after the #
 * or of the query keeps the path, so it is not a new page view.
 */
export function usePageViews(pathname: string): void {
  // StrictMode runs effects twice in development; the same page must not count twice.
  const sent = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (sent.current === pathname) return;
    sent.current = pathname;
    trackPageView(pathname, analyticsPageTitle(pathname, document.title));
  }, [pathname]);
}
