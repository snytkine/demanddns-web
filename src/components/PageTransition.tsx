import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from 'react';
import { useLocation, type Location } from 'react-router-dom';
import { usePageViews } from '../hooks/usePageViews';
import { moveFocusTo } from '../lib/focus';

interface PageTransitionProps {
  /** Renders the routes for the location currently on screen. */
  readonly children: (location: Location) => ReactNode;
}

/**
 * Animates the old page out, then swaps in the new page and animates it in. The new page's <h1> then
 * gets the focus, so a screen reader reads where the visitor is and Tab goes on from the page, not
 * from the link that was clicked (WCAG 2.4.3). The first page of a visit keeps the focus where the
 * browser puts it.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const [displayed, setDisplayed] = useState(location);
  // While the router is ahead of what is on screen, the old page is leaving.
  const stage = location.pathname === displayed.pathname ? 'enter' : 'exit';
  // A change of the part after the # (or of the query) on the same page is not a new page: it is shown
  // at once, as the page itself reads it, for example to choose a topic of the documentation.
  const shown = stage === 'enter' ? location : displayed;
  const page = useRef<HTMLDivElement>(null);
  // The page whose heading had the focus last; starting with the first page leaves its focus alone.
  const focusedPath = useRef(displayed.pathname);
  // Counted once the page is on screen, so the view carries the new page's title, not the leaving one's.
  usePageViews(displayed.pathname);

  useEffect(() => {
    if (focusedPath.current === displayed.pathname) return;
    focusedPath.current = displayed.pathname;
    const heading = page.current?.querySelector('h1');
    if (heading) moveFocusTo(heading);
  }, [displayed.pathname]);

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || stage !== 'exit') return;
    setDisplayed(location);
    window.scrollTo(0, 0);
  };

  return (
    <div ref={page} className={`page page--${stage}`} onAnimationEnd={handleAnimationEnd}>
      {children(shown)}
    </div>
  );
}
